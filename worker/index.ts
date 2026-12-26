import { Hono } from 'hono'

export interface Env {
  DB: D1Database
  BOOTH_PIN?: string
  BOOTH_DEFAULT_PIN?: string
}

interface ProductRow {
  id: string
  slug: string
  category: string
  name_en: string
  name_bm: string
  desc_en: string
  desc_bm: string
  price_sen: number
  stock: number
  image_url: string
  badge_en: string | null
  badge_bm: string | null
  is_featured: number
  is_active: number
  sort_order: number
  updated_at: string
}

interface OrderRow {
  id: string
  source: string
  customer_name: string
  customer_phone: string | null
  pickup_slot: string | null
  payment_method: string
  payment_status: string
  fulfillment_status: string
  gift_note: string | null
  total_sen: number
  total_qty: number
  created_at: string
  updated_at: string
}

interface OrderItemRow {
  id: number
  order_id: string
  product_id: string
  product_name_en: string
  product_name_bm: string
  unit_price_sen: number
  quantity: number
  subtotal_sen: number
}

const app = new Hono<{ Bindings: Env }>()

function nowIso(): string {
  return new Date().toISOString()
}

function logEvent(level: 'info' | 'warn' | 'error', event: string, meta: Record<string, unknown> = {}) {
  console.log(JSON.stringify({ ts: nowIso(), level, event, ...meta }))
}

function generateOrderId(): string {
  const num = Math.floor(1000 + Math.random() * 9000)
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  const suffix = chars[Math.floor(Math.random() * chars.length)]
  return `TF-26-${num}${suffix}`
}

async function getSettingsMap(db: D1Database): Promise<Record<string, string>> {
  const { results } = await db.prepare('SELECT key, value FROM booth_settings').all<{ key: string; value: string }>()
  const map: Record<string, string> = {}
  for (const row of results || []) {
    map[row.key] = row.value
  }
  return map
}

async function verifyBoothPin(db: D1Database, env: Env, providedPin: string | undefined): Promise<boolean> {
  if (!providedPin) return false
  const settings = await getSettingsMap(db)
  const expected = settings.booth_pin || env.BOOTH_PIN || env.BOOTH_DEFAULT_PIN || '2026'
  return providedPin.trim() === expected.trim()
}

function buildWhatsAppUrl(
  whatsappNumber: string,
  orderId: string,
  customerName: string,
  pickupSlot: string,
  paymentMethod: string,
  items: Array<{ name: string; qty: number; subtotalSen: number }>,
  totalSen: number,
  giftNote: string
): string {
  const lines = [
    `Hi Tiny Foody! New Pre-Order: *${orderId}*`,
    `Name: ${customerName}`,
    `Pickup: ${pickupSlot || '31 Dec 2026'}`,
    `Payment: ${paymentMethod === 'duitnow_qr' ? 'DuitNow QR' : 'Cash at Booth'}`,
    '',
    'Items:',
    ...items.map((it) => `- ${it.qty}x ${it.name} (RM${(it.subtotalSen / 100).toFixed(2)})`),
    '',
    `*Total: RM${(totalSen / 100).toFixed(2)}*`,
  ]
  if (giftNote) {
    lines.push(`Gift Note: "${giftNote}"`)
  }
  const rawPhone = (whatsappNumber || '60106190000').replace(/[^\d]/g, '')
  const cleanPhone = rawPhone.startsWith('0') ? `6${rawPhone}` : rawPhone
  const text = encodeURIComponent(lines.join('\n'))
  return cleanPhone ? `https://wa.me/${cleanPhone}?text=${text}` : `https://wa.me/?text=${text}`
}

// 1. Public Storefront Data
app.get('/api/storefront', async (c) => {
  try {
    const db = c.env.DB
    const [productsRes, settings, statsRow] = await Promise.all([
      db.prepare('SELECT * FROM products WHERE is_active = 1 ORDER BY sort_order ASC, id ASC').all<ProductRow>(),
      getSettingsMap(db),
      db
        .prepare(
          `SELECT
            COALESCE(SUM(CASE WHEN fulfillment_status != 'cancelled' THEN total_qty ELSE 0 END), 0) AS treats_sold,
            COALESCE(SUM(CASE WHEN fulfillment_status != 'cancelled' THEN 1 ELSE 0 END), 0) AS orders_count,
            COALESCE(SUM(CASE WHEN fulfillment_status != 'cancelled' THEN total_sen ELSE 0 END), 0) AS revenue_sen
          FROM orders`
        )
        .first<{ treats_sold: number; orders_count: number; revenue_sen: number }>(),
    ])

    const { booth_pin: _hiddenPin, ...publicSettings } = settings
    const showPublicRev = publicSettings.show_public_revenue === 'true'
    let pickupSlots: string[] = ['4:30 PM – 6:00 PM', '6:00 PM – 8:00 PM', '8:00 PM – 10:00 PM', 'Walk-in / Anytime']
    try {
      if (publicSettings.pickup_slots) {
        const parsed = JSON.parse(publicSettings.pickup_slots)
        if (Array.isArray(parsed) && parsed.length > 0) pickupSlots = parsed
      }
    } catch {
      // keep defaults
    }

    return c.json({
      ok: true,
      products: productsRes.results || [],
      settings: {
        ...publicSettings,
        pickup_slots_list: pickupSlots,
      },
      progress: {
        treats_sold: Number(statsRow?.treats_sold || 0),
        orders_count: Number(statsRow?.orders_count || 0),
        treats_goal: Math.max(1, Number(publicSettings.treats_goal || 100)),
        revenue_goal_rm: Math.max(1, Number(publicSettings.revenue_goal_rm || 300)),
        show_public_revenue: showPublicRev,
        ...(showPublicRev ? { revenue_sen: Number(statsRow?.revenue_sen || 0) } : {}),
      },
    })
  } catch (err) {
    logEvent('error', 'storefront_fetch_failed', { error: String(err) })
    return c.json({ ok: false, error: 'Failed to load storefront data' }, 500)
  }
})

// 2. Public Pre-Order Checkout
app.post('/api/orders', async (c) => {
  try {
    const body = await c.req.json<{
      customer_name?: string
      customer_phone?: string
      pickup_slot?: string
      payment_method?: string
      gift_note?: string
      items?: Array<{ product_id: string; quantity: number }>
    }>()

    const customerName = (body.customer_name || '').trim()
    const customerPhone = (body.customer_phone || '').trim()
    const pickupSlot = (body.pickup_slot || 'Walk-in / Anytime').trim()
    const paymentMethod = body.payment_method === 'cash' ? 'cash' : 'duitnow_qr'
    const giftNote = (body.gift_note || '').trim().slice(0, 220)
    const rawItems = Array.isArray(body.items) ? body.items : []

    if (!customerName || customerName.length < 2) {
      return c.json({ ok: false, error: 'Please enter your name.' }, 400)
    }
    if (rawItems.length === 0) {
      return c.json({ ok: false, error: 'Your cart is empty.' }, 400)
    }

    // Aggregate quantities per product_id
    const qtyByProduct = new Map<string, number>()
    for (const item of rawItems) {
      const q = Math.floor(Number(item.quantity || 0))
      if (!item.product_id || q <= 0 || q > 50) continue
      qtyByProduct.set(item.product_id, (qtyByProduct.get(item.product_id) || 0) + q)
    }
    if (qtyByProduct.size === 0) {
      return c.json({ ok: false, error: 'No valid items in cart.' }, 400)
    }

    const db = c.env.DB
    const ids = Array.from(qtyByProduct.keys())
    const placeholders = ids.map(() => '?').join(',')
    const { results: products } = await db
      .prepare(`SELECT * FROM products WHERE id IN (${placeholders}) AND is_active = 1`)
      .bind(...ids)
      .all<ProductRow>()

    const productMap = new Map((products || []).map((p) => [p.id, p]))
    const outOfStock: string[] = []
    const lineItems: Array<{
      product: ProductRow
      quantity: number
      subtotalSen: number
    }> = []

    let totalSen = 0
    let totalQty = 0

    for (const [pid, qty] of qtyByProduct.entries()) {
      const prod = productMap.get(pid)
      if (!prod) {
        return c.json({ ok: false, error: `Item not found: ${pid}` }, 404)
      }
      if (prod.stock < qty) {
        outOfStock.push(`${prod.name_en} (only ${prod.stock} left)`)
        continue
      }
      const subtotalSen = prod.price_sen * qty
      totalSen += subtotalSen
      totalQty += qty
      lineItems.push({ product: prod, quantity: qty, subtotalSen })
    }

    if (outOfStock.length > 0) {
      return c.json({ ok: false, error: `Not enough stock for: ${outOfStock.join(', ')}`, outOfStock }, 409)
    }

    const orderId = generateOrderId()
    const ts = nowIso()

    // Transactional batch: verify & decrement stock + insert order & items
    const statements: D1PreparedStatement[] = [
      db
        .prepare(
          `INSERT INTO orders (id, source, customer_name, customer_phone, pickup_slot, payment_method, payment_status, fulfillment_status, gift_note, total_sen, total_qty, created_at, updated_at)
           VALUES (?, 'online', ?, ?, ?, ?, 'pending', 'new', ?, ?, ?, ?, ?)`
        )
        .bind(orderId, customerName, customerPhone, pickupSlot, paymentMethod, giftNote || null, totalSen, totalQty, ts, ts),
    ]

    for (const li of lineItems) {
      statements.push(
        db
          .prepare('UPDATE products SET stock = stock - ?, updated_at = ? WHERE id = ? AND stock >= ?')
          .bind(li.quantity, ts, li.product.id, li.quantity)
      )
      statements.push(
        db
          .prepare(
            `INSERT INTO order_items (order_id, product_id, product_name_en, product_name_bm, unit_price_sen, quantity, subtotal_sen)
             VALUES (?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(orderId, li.product.id, li.product.name_en, li.product.name_bm, li.product.price_sen, li.quantity, li.subtotalSen)
      )
    }

    const batchResults = await db.batch(statements)
    // Verify all stock updates affected 1 row
    for (let i = 0; i < lineItems.length; i++) {
      const updateRes = batchResults[1 + i * 2]
      if (!updateRes.meta || updateRes.meta.changes !== 1) {
        // Rollback cleanly if a race condition occurred
        await db.prepare('DELETE FROM orders WHERE id = ?').bind(orderId).run()
        return c.json({ ok: false, error: 'Stock just changed. Please refresh and try again.' }, 409)
      }
    }

    const settings = await getSettingsMap(db)
    const waUrl = buildWhatsAppUrl(
      settings.whatsapp_number || '',
      orderId,
      customerName,
      pickupSlot,
      paymentMethod,
      lineItems.map((l) => ({ name: l.product.name_en, qty: l.quantity, subtotalSen: l.subtotalSen })),
      totalSen,
      giftNote
    )

    logEvent('info', 'order_created', { orderId, totalSen, totalQty, paymentMethod })

    return c.json(
      {
        ok: true,
        order: {
          id: orderId,
          customer_name: customerName,
          customer_phone: customerPhone,
          pickup_slot: pickupSlot,
          payment_method: paymentMethod,
          gift_note: giftNote,
          total_sen: totalSen,
          total_qty: totalQty,
          duitnow_qr_url: settings.duitnow_qr_url || '',
          whatsapp_url: waUrl,
          items: lineItems.map((l) => ({
            product_id: l.product.id,
            name_en: l.product.name_en,
            name_bm: l.product.name_bm,
            quantity: l.quantity,
            unit_price_sen: l.product.price_sen,
            subtotal_sen: l.subtotalSen,
          })),
        },
      },
      201
    )
  } catch (err) {
    logEvent('error', 'order_create_failed', { error: String(err) })
    return c.json({ ok: false, error: 'Could not place order. Please try again.' }, 500)
  }
})

// 3. Serve Uploaded Media Assets from D1
app.get('/api/media/:key', async (c) => {
  try {
    const key = c.req.param('key')
    const row = await c.env.DB.prepare('SELECT content_type, data FROM media_assets WHERE key = ?')
      .bind(key)
      .first<{ content_type: string; data: ArrayBuffer | number[] }>()
    if (!row) {
      return c.json({ ok: false, error: 'Not found' }, 404)
    }
    const bytes = row.data instanceof ArrayBuffer ? new Uint8Array(row.data) : new Uint8Array(row.data)
    return new Response(bytes, {
      headers: {
        'Content-Type': row.content_type || 'image/jpeg',
        'Cache-Control': 'public, max-age=3600',
      },
    })
  } catch (err) {
    logEvent('error', 'media_fetch_failed', { error: String(err) })
    return c.json({ ok: false, error: 'Media error' }, 500)
  }
})

// 4. Booth Auth Check
app.post('/api/booth/auth', async (c) => {
  const body = await c.req.json<{ pin?: string }>().catch(() => ({ pin: '' }))
  const ok = await verifyBoothPin(c.env.DB, c.env, body.pin)
  if (!ok) return c.json({ ok: false, error: 'Incorrect PIN' }, 401)
  return c.json({ ok: true })
})

// Middleware guard for /api/booth/* (except /auth)
app.use('/api/booth/*', async (c, next) => {
  if (c.req.path === '/api/booth/auth') return next()
  const pin = c.req.header('X-Booth-Pin')
  const ok = await verifyBoothPin(c.env.DB, c.env, pin)
  if (!ok) {
    return c.json({ ok: false, error: 'Unauthorized: invalid Booth PIN' }, 401)
  }
  return next()
})

// 5. Booth Dashboard Full Data
app.get('/api/booth/dashboard', async (c) => {
  try {
    const db = c.env.DB
    const [productsRes, ordersRes, itemsRes, settings] = await Promise.all([
      db.prepare('SELECT * FROM products ORDER BY sort_order ASC, id ASC').all<ProductRow>(),
      db.prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 200').all<OrderRow>(),
      db.prepare('SELECT * FROM order_items ORDER BY id ASC').all<OrderItemRow>(),
      getSettingsMap(db),
    ])

    const itemsByOrder = new Map<string, OrderItemRow[]>()
    for (const it of itemsRes.results || []) {
      const list = itemsByOrder.get(it.order_id) || []
      list.push(it)
      itemsByOrder.set(it.order_id, list)
    }

    const orders = (ordersRes.results || []).map((o) => ({
      ...o,
      items: itemsByOrder.get(o.id) || [],
    }))

    let totalRevenueSen = 0
    let paidRevenueSen = 0
    let pendingRevenueSen = 0
    let cashSen = 0
    let duitnowSen = 0
    let totalTreatsSold = 0
    let activeOrders = 0
    const productSales = new Map<string, { name_en: string; qty: number; revenue_sen: number }>()

    for (const o of orders) {
      if (o.fulfillment_status === 'cancelled') continue
      activeOrders += 1
      totalRevenueSen += o.total_sen
      totalTreatsSold += o.total_qty
      if (o.payment_status === 'paid') {
        paidRevenueSen += o.total_sen
        if (o.payment_method === 'cash') cashSen += o.total_sen
        else duitnowSen += o.total_sen
      } else {
        pendingRevenueSen += o.total_sen
      }
      for (const it of o.items) {
        const cur = productSales.get(it.product_id) || { name_en: it.product_name_en, qty: 0, revenue_sen: 0 }
        cur.qty += it.quantity
        cur.revenue_sen += it.subtotal_sen
        productSales.set(it.product_id, cur)
      }
    }

    const topProducts = Array.from(productSales.values())
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 6)

    return c.json({
      ok: true,
      products: productsRes.results || [],
      orders,
      settings,
      summary: {
        total_revenue_sen: totalRevenueSen,
        paid_revenue_sen: paidRevenueSen,
        pending_revenue_sen: pendingRevenueSen,
        cash_sen: cashSen,
        duitnow_sen: duitnowSen,
        total_treats_sold: totalTreatsSold,
        total_orders: activeOrders,
        top_products: topProducts,
      },
    })
  } catch (err) {
    logEvent('error', 'booth_dashboard_failed', { error: String(err) })
    return c.json({ ok: false, error: 'Failed to load booth dashboard' }, 500)
  }
})

// 6. Booth Walk-In 2-Tap POS Sale
app.post('/api/booth/pos-sale', async (c) => {
  try {
    const body = await c.req.json<{
      payment_method?: string
      customer_name?: string
      items?: Array<{ product_id: string; quantity: number }>
    }>()

    const paymentMethod = body.payment_method === 'duitnow_qr' ? 'duitnow_qr' : 'cash'
    const customerName = (body.customer_name || 'Walk-in Customer').trim()
    const rawItems = Array.isArray(body.items) ? body.items : []
    if (rawItems.length === 0) return c.json({ ok: false, error: 'No items selected' }, 400)

    const db = c.env.DB
    const qtyByProduct = new Map<string, number>()
    for (const it of rawItems) {
      const q = Math.floor(Number(it.quantity || 0))
      if (it.product_id && q > 0) qtyByProduct.set(it.product_id, (qtyByProduct.get(it.product_id) || 0) + q)
    }

    const ids = Array.from(qtyByProduct.keys())
    const placeholders = ids.map(() => '?').join(',')
    const { results: products } = await db
      .prepare(`SELECT * FROM products WHERE id IN (${placeholders})`)
      .bind(...ids)
      .all<ProductRow>()
    const productMap = new Map((products || []).map((p) => [p.id, p]))

    let totalSen = 0
    let totalQty = 0
    const lines: Array<{ product: ProductRow; qty: number; subtotalSen: number }> = []

    for (const [pid, qty] of qtyByProduct.entries()) {
      const p = productMap.get(pid)
      if (!p) return c.json({ ok: false, error: `Unknown product ${pid}` }, 404)
      const subtotalSen = p.price_sen * qty
      totalSen += subtotalSen
      totalQty += qty
      lines.push({ product: p, qty, subtotalSen })
    }

    const orderId = generateOrderId()
    const ts = nowIso()

    const statements: D1PreparedStatement[] = [
      db
        .prepare(
          `INSERT INTO orders (id, source, customer_name, customer_phone, pickup_slot, payment_method, payment_status, fulfillment_status, gift_note, total_sen, total_qty, created_at, updated_at)
           VALUES (?, 'booth_pos', ?, '', 'Walk-in Booth', ?, 'paid', 'collected', NULL, ?, ?, ?, ?)`
        )
        .bind(orderId, customerName, paymentMethod, totalSen, totalQty, ts, ts),
    ]

    for (const l of lines) {
      statements.push(
        db
          .prepare('UPDATE products SET stock = MAX(0, stock - ?), updated_at = ? WHERE id = ?')
          .bind(l.qty, ts, l.product.id)
      )
      statements.push(
        db
          .prepare(
            `INSERT INTO order_items (order_id, product_id, product_name_en, product_name_bm, unit_price_sen, quantity, subtotal_sen)
             VALUES (?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(orderId, l.product.id, l.product.name_en, l.product.name_bm, l.product.price_sen, l.qty, l.subtotalSen)
      )
    }

    await db.batch(statements)
    logEvent('info', 'pos_sale_recorded', { orderId, totalSen, totalQty, paymentMethod })
    return c.json({ ok: true, order_id: orderId, total_sen: totalSen, total_qty: totalQty }, 201)
  } catch (err) {
    logEvent('error', 'pos_sale_failed', { error: String(err) })
    return c.json({ ok: false, error: 'Failed to record walk-in sale' }, 500)
  }
})

// 7. Update Order Status (auto-restores stock on cancel)
app.patch('/api/booth/orders/:id', async (c) => {
  try {
    const orderId = c.req.param('id')
    const body = await c.req.json<{ payment_status?: string; fulfillment_status?: string }>()
    const db = c.env.DB

    const existing = await db.prepare('SELECT * FROM orders WHERE id = ?').bind(orderId).first<OrderRow>()
    if (!existing) return c.json({ ok: false, error: 'Order not found' }, 404)

    const nextPayment = body.payment_status === 'paid' || body.payment_status === 'pending' ? body.payment_status : existing.payment_status
    const validFulfill = ['new', 'ready', 'collected', 'cancelled']
    const nextFulfill = body.fulfillment_status && validFulfill.includes(body.fulfillment_status) ? body.fulfillment_status : existing.fulfillment_status
    const ts = nowIso()

    const statements: D1PreparedStatement[] = [
      db
        .prepare('UPDATE orders SET payment_status = ?, fulfillment_status = ?, updated_at = ? WHERE id = ?')
        .bind(nextPayment, nextFulfill, ts, orderId),
    ]

    if (existing.fulfillment_status !== 'cancelled' && nextFulfill === 'cancelled') {
      const { results: items } = await db
        .prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?')
        .bind(orderId)
        .all<{ product_id: string; quantity: number }>()
      for (const it of items || []) {
        statements.push(
          db
            .prepare('UPDATE products SET stock = stock + ?, updated_at = ? WHERE id = ?')
            .bind(it.quantity, ts, it.product_id)
        )
      }
    }

    await db.batch(statements)
    logEvent('info', 'order_updated', { orderId, nextPayment, nextFulfill })
    return c.json({ ok: true })
  } catch (err) {
    logEvent('error', 'order_update_failed', { error: String(err) })
    return c.json({ ok: false, error: 'Failed to update order' }, 500)
  }
})

// 8. Update Product (Price, Stock, Active, Image, Names)
app.patch('/api/booth/products/:id', async (c) => {
  try {
    const id = c.req.param('id')
    const body = await c.req.json<Partial<ProductRow>>()
    const db = c.env.DB
    const existing = await db.prepare('SELECT * FROM products WHERE id = ?').bind(id).first<ProductRow>()
    if (!existing) return c.json({ ok: false, error: 'Product not found' }, 404)

    const ts = nowIso()
    await db
      .prepare(
        `UPDATE products SET
          name_en = ?, name_bm = ?, desc_en = ?, desc_bm = ?,
          price_sen = ?, stock = ?, image_url = ?,
          is_featured = ?, is_active = ?, updated_at = ?
         WHERE id = ?`
      )
      .bind(
        body.name_en ?? existing.name_en,
        body.name_bm ?? existing.name_bm,
        body.desc_en ?? existing.desc_en,
        body.desc_bm ?? existing.desc_bm,
        body.price_sen !== undefined ? Math.max(0, Math.round(Number(body.price_sen))) : existing.price_sen,
        body.stock !== undefined ? Math.max(0, Math.round(Number(body.stock))) : existing.stock,
        body.image_url ?? existing.image_url,
        body.is_featured !== undefined ? (body.is_featured ? 1 : 0) : existing.is_featured,
        body.is_active !== undefined ? (body.is_active ? 1 : 0) : existing.is_active,
        ts,
        id
      )
      .run()

    return c.json({ ok: true })
  } catch (err) {
    logEvent('error', 'product_update_failed', { error: String(err) })
    return c.json({ ok: false, error: 'Failed to update product' }, 500)
  }
})

// 9. Update Booth Settings
app.patch('/api/booth/settings', async (c) => {
  try {
    const body = await c.req.json<Record<string, string>>()
    const allowed = new Set([
      'venue_en',
      'venue_bm',
      'event_date_iso',
      'booth_hours',
      'pickup_slots',
      'whatsapp_number',
      'treats_goal',
      'revenue_goal_rm',
      'show_public_revenue',
      'duitnow_qr_url',
      'booth_pin',
      'announcement_en',
      'announcement_bm',
    ])
    const db = c.env.DB
    const ts = nowIso()
    const statements: D1PreparedStatement[] = []
    for (const [k, v] of Object.entries(body)) {
      if (!allowed.has(k)) continue
      statements.push(
        db
          .prepare('INSERT INTO booth_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at')
          .bind(k, String(v ?? ''), ts)
      )
    }
    if (statements.length > 0) await db.batch(statements)
    logEvent('info', 'settings_updated', { keys: Object.keys(body).filter((k) => allowed.has(k)) })
    return c.json({ ok: true })
  } catch (err) {
    logEvent('error', 'settings_update_failed', { error: String(err) })
    return c.json({ ok: false, error: 'Failed to save settings' }, 500)
  }
})

// 10. Upload Image (DuitNow QR / Custom Product Photo) into D1 media_assets
app.post('/api/booth/upload', async (c) => {
  try {
    const form = await c.req.formData()
    const file = form.get('file')
    const slot = String(form.get('slot') || 'upload').replace(/[^a-zA-Z0-9_-]/g, '')
    if (!(file instanceof File)) {
      return c.json({ ok: false, error: 'Missing file' }, 400)
    }
    const allowedMime = new Set(['image/jpeg', 'image/png', 'image/webp'])
    if (!allowedMime.has(file.type)) {
      return c.json({ ok: false, error: 'Only JPEG, PNG, or WebP images are supported' }, 400)
    }
    if (file.size > 1_800_000) {
      return c.json({ ok: false, error: 'Image too large (max 1.8 MB after compression)' }, 400)
    }
    const buf = await file.arrayBuffer()
    const key = `${slot || 'asset'}`
    const ts = nowIso()

    await c.env.DB.prepare(
      `INSERT INTO media_assets (key, content_type, data, updated_at) VALUES (?, ?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET content_type = excluded.content_type, data = excluded.data, updated_at = excluded.updated_at`
    )
      .bind(key, file.type, new Uint8Array(buf), ts)
      .run()

    const url = `/api/media/${key}?v=${Date.now()}`
    if (slot === 'duitnow-qr') {
      await c.env.DB.prepare(
        `INSERT INTO booth_settings (key, value, updated_at) VALUES ('duitnow_qr_url', ?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
      )
        .bind(url, ts)
        .run()
    }
    return c.json({ ok: true, url })
  } catch (err) {
    logEvent('error', 'upload_failed', { error: String(err) })
    return c.json({ ok: false, error: 'Image upload failed' }, 500)
  }
})

export default app
