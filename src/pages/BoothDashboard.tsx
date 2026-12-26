import React, { useEffect, useState } from 'react'
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  ClipboardList,
  Lock,
  Package,
  PiggyBank,
  Plus,
  QrCode,
  RefreshCw,
  Settings,
  Sparkles,
  Store,
  Upload,
  XCircle,
} from 'lucide-react'
import type { Product } from '../types'
import { formatRM } from '../types'

interface BoothOrderItem {
  id: number
  product_id: string
  product_name_en: string
  product_name_bm: string
  unit_price_sen: number
  quantity: number
  subtotal_sen: number
}

interface BoothOrder {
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
  items: BoothOrderItem[]
}

interface BoothSummary {
  total_revenue_sen: number
  paid_revenue_sen: number
  pending_revenue_sen: number
  cash_sen: number
  duitnow_sen: number
  total_treats_sold: number
  total_orders: number
  top_products: Array<{ name_en: string; qty: number; revenue_sen: number }>
}

interface DashboardData {
  ok: boolean
  products: Product[]
  orders: BoothOrder[]
  settings: Record<string, string>
  summary: BoothSummary
}

type Tab = 'pos' | 'earnings' | 'orders' | 'menu' | 'settings'

async function compressImageFile(file: File, maxDim = 900): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      let { width, height } = img
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width)
          width = maxDim
        } else {
          width = Math.round((width * maxDim) / height)
          height = maxDim
        }
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) return reject(new Error('Canvas error'))
      ctx.drawImage(img, 0, 0, width, height)
      canvas.toBlob(
        (blob) => {
          if (!blob) return reject(new Error('Compression failed'))
          resolve(blob)
        },
        'image/jpeg',
        0.84
      )
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Invalid image'))
    }
    img.src = url
  })
}

export const BoothDashboard: React.FC = () => {
  const [pin, setPin] = useState(() => {
    try {
      return sessionStorage.getItem('tf_booth_pin') || ''
    } catch {
      return ''
    }
  })
  const [pinInput, setPinInput] = useState('')
  const [pinError, setPinError] = useState('')
  const [authed, setAuthed] = useState(false)
  const [loading, setLoading] = useState(false)
  const [tab, setTab] = useState<Tab>('pos')
  const [data, setData] = useState<DashboardData | null>(null)
  const [toast, setToast] = useState('')

  // POS cart state
  const [posCart, setPosCart] = useState<Record<string, number>>({})
  const [posBusy, setPosBusy] = useState(false)

  // Settings form state
  const [settingsForm, setSettingsForm] = useState<Record<string, string>>({})
  const [savingSettings, setSavingSettings] = useState(false)
  const [uploadingSlot, setUploadingSlot] = useState('')

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(''), 2600)
  }

  async function loadDashboard(activePin: string) {
    setLoading(true)
    try {
      const res = await fetch('/api/booth/dashboard', {
        headers: { 'X-Booth-Pin': activePin },
      })
      if (res.status === 401) {
        setAuthed(false)
        setPinError('Invalid PIN')
        return false
      }
      const json = (await res.json()) as DashboardData
      if (!json.ok) return false
      setData(json)
      setSettingsForm(json.settings || {})
      setAuthed(true)
      setPinError('')
      try {
        sessionStorage.setItem('tf_booth_pin', activePin)
      } catch {
        // ignore
      }
      return true
    } catch {
      setPinError('Network error')
      return false
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (pin) {
      loadDashboard(pin)
    }
  }, [])

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    const clean = pinInput.trim()
    if (!clean) return
    setPin(clean)
    await loadDashboard(clean)
  }

  async function handlePosSale(method: 'cash' | 'duitnow_qr') {
    const items = Object.entries(posCart)
      .filter(([, q]) => q > 0)
      .map(([product_id, quantity]) => ({ product_id, quantity }))
    if (items.length === 0) return
    setPosBusy(true)
    try {
      const res = await fetch('/api/booth/pos-sale', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Booth-Pin': pin },
        body: JSON.stringify({ payment_method: method, items }),
      })
      const json = (await res.json()) as { ok: boolean; total_sen?: number; error?: string }
      if (!json.ok) {
        showToast(json.error || 'Sale failed')
        return
      }
      setPosCart({})
      showToast(`Sale recorded (${formatRM(json.total_sen || 0)} · ${method === 'cash' ? 'Cash' : 'DuitNow QR'})!`)
      await loadDashboard(pin)
    } finally {
      setPosBusy(false)
    }
  }

  async function updateOrder(orderId: string, patch: { payment_status?: string; fulfillment_status?: string }) {
    const res = await fetch(`/api/booth/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'X-Booth-Pin': pin },
      body: JSON.stringify(patch),
    })
    if (res.ok) {
      showToast(`Order ${orderId} updated`)
      await loadDashboard(pin)
    }
  }

  async function updateProduct(id: string, patch: Partial<Product>) {
    const res = await fetch(`/api/booth/products/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'X-Booth-Pin': pin },
      body: JSON.stringify(patch),
    })
    if (res.ok) {
      showToast('Product saved')
      await loadDashboard(pin)
    }
  }

  async function handleUploadImage(slot: string, file: File, productId?: string) {
    setUploadingSlot(slot)
    try {
      const compressed = await compressImageFile(file)
      const form = new FormData()
      form.append('slot', slot)
      form.append('file', new File([compressed], `${slot}.jpg`, { type: 'image/jpeg' }))
      const res = await fetch('/api/booth/upload', {
        method: 'POST',
        headers: { 'X-Booth-Pin': pin },
        body: form,
      })
      const json = (await res.json()) as { ok: boolean; url?: string; error?: string }
      if (!json.ok || !json.url) {
        showToast(json.error || 'Upload failed')
        return
      }
      if (productId) {
        await updateProduct(productId, { image_url: json.url })
      } else {
        setSettingsForm((prev) => ({ ...prev, duitnow_qr_url: json.url! }))
        showToast('DuitNow QR uploaded!')
        await loadDashboard(pin)
      }
    } catch {
      showToast('Could not upload image')
    } finally {
      setUploadingSlot('')
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault()
    setSavingSettings(true)
    try {
      const res = await fetch('/api/booth/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'X-Booth-Pin': pin },
        body: JSON.stringify(settingsForm),
      })
      if (res.ok) {
        if (settingsForm.booth_pin && settingsForm.booth_pin !== pin) {
          setPin(settingsForm.booth_pin)
          try {
            sessionStorage.setItem('tf_booth_pin', settingsForm.booth_pin)
          } catch {
            // ignore
          }
        }
        showToast('Booth settings saved!')
        await loadDashboard(settingsForm.booth_pin || pin)
      }
    } finally {
      setSavingSettings(false)
    }
  }

  if (!authed) {
    return (
      <div className="min-h-screen patisserie-stripes flex items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-3xl bg-[#FFFDF9] border border-[#1B365D]/15 p-7 shadow-xl space-y-5">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#1B365D] text-[#FCF7F2] flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="font-display text-2xl font-extrabold text-[#1B365D]">Tiny Foody Booth POS</h1>
            <p className="text-xs text-[#1B365D]/70">Enter Parent PIN to manage orders, stock &amp; live earnings.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-3">
            <input
              type="password"
              inputMode="numeric"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter PIN (default: 2026)"
              className="w-full text-center tracking-[0.3em] font-bold text-lg rounded-2xl bg-[#FCF7F2] border-2 border-[#1B365D]/20 py-3 px-4 focus:outline-none focus:border-[#1B365D]"
              autoFocus
            />
            {pinError && <p className="text-xs text-center font-bold text-[#B84A5E]">{pinError}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#1B365D] text-[#FCF7F2] py-3 text-sm font-extrabold hover:bg-[#132847] cursor-pointer"
            >
              {loading ? 'Checking...' : 'Unlock Booth Dashboard'}
            </button>
          </form>

          <a
            href="/"
            className="flex items-center justify-center gap-1.5 text-xs font-bold text-[#1B365D]/70 hover:text-[#1B365D]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to tinyceos.com</span>
          </a>
        </div>
      </div>
    )
  }

  const products = data?.products || []
  const orders = data?.orders || []
  const summary = data?.summary || {
    total_revenue_sen: 0,
    paid_revenue_sen: 0,
    pending_revenue_sen: 0,
    cash_sen: 0,
    duitnow_sen: 0,
    total_treats_sold: 0,
    total_orders: 0,
    top_products: [],
  }

  const posTotalSen = Object.entries(posCart).reduce((sum, [pid, qty]) => {
    const p = products.find((x) => x.id === pid)
    return sum + (p ? p.price_sen * qty : 0)
  }, 0)
  const posTotalQty = Object.values(posCart).reduce((a, b) => a + b, 0)
  const revGoalSen = Math.max(100, Number(settingsForm.revenue_goal_rm || 300) * 100)
  const revPct = Math.min(100, Math.round((summary.paid_revenue_sen / revGoalSen) * 100))

  return (
    <div className="min-h-screen bg-[#FCF7F2] text-[#1B365D] pb-24">
      <div className="awning-bar h-2 w-full" />

      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#FFFDF9] border-b border-[#1B365D]/12 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <a
              href="/"
              className="w-9 h-9 rounded-full bg-[#FCF7F2] border border-[#1B365D]/15 flex items-center justify-center hover:bg-[#FBE9E7]"
              title="Back to Storefront"
            >
              <ArrowLeft className="w-4 h-4" />
            </a>
            <div>
              <h1 className="font-display text-lg sm:text-xl font-extrabold leading-none">Tiny Foody · Booth HQ</h1>
              <p className="text-[11px] text-[#1B365D]/65 font-semibold mt-0.5">
                Paid: <strong className="text-[#4D7258]">{formatRM(summary.paid_revenue_sen)}</strong> ·{' '}
                {summary.total_treats_sold} treats sold
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => loadDashboard(pin)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FCF7F2] border border-[#1B365D]/15 px-3.5 py-2 text-xs font-bold hover:bg-[#FBE9E7] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </header>

      {toast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#1B365D] text-[#FCF7F2] px-5 py-2.5 text-xs font-bold shadow-xl">
          {toast}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="max-w-6xl mx-auto px-4 pt-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {(
            [
              ['pos', 'Walk-In POS', Store],
              ['earnings', 'Kids Earnings', PiggyBank],
              ['orders', `Orders (${orders.length})`, ClipboardList],
              ['menu', 'Menu & Stock', Package],
              ['settings', 'Settings & QR', Settings],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                tab === id
                  ? 'bg-[#1B365D] text-[#FCF7F2] border-[#1B365D]'
                  : 'bg-[#FFFDF9] text-[#1B365D]/80 border-[#1B365D]/15 hover:border-[#1B365D]/40'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <main className="max-w-6xl mx-auto px-4 py-4 space-y-6">
        {/* TAB 1: WALK-IN POS */}
        {tab === 'pos' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {products
                .filter((p) => p.is_active)
                .map((p) => {
                  const qty = posCart[p.id] || 0
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPosCart((prev) => ({ ...prev, [p.id]: (prev[p.id] || 0) + 1 }))}
                      className={`relative text-left rounded-2xl p-3 border-2 transition-all cursor-pointer active:scale-[0.98] ${
                        qty > 0
                          ? 'bg-[#FBE9E7] border-[#1B365D] shadow-sm'
                          : 'bg-[#FFFDF9] border-[#1B365D]/12 hover:border-[#1B365D]/35'
                      }`}
                    >
                      {qty > 0 && (
                        <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#1B365D] text-[#FCF7F2] text-xs font-extrabold flex items-center justify-center shadow">
                          {qty}
                        </span>
                      )}
                      <img src={p.image_url} alt={p.name_en} className="w-full h-24 object-cover rounded-xl mb-2" />
                      <div className="text-xs font-bold leading-snug line-clamp-2">{p.name_en}</div>
                      <div className="flex items-center justify-between mt-1.5">
                        <span className="text-sm font-extrabold text-[#D46A84]">{formatRM(p.price_sen)}</span>
                        <span className="text-[11px] font-semibold text-[#1B365D]/60">{p.stock} left</span>
                      </div>
                    </button>
                  )
                })}
            </div>

            {/* Sticky POS Checkout Bar */}
            {posTotalQty > 0 && (
              <div className="fixed bottom-0 inset-x-0 z-40 bg-[#1B365D] text-[#FCF7F2] px-4 py-3.5 shadow-2xl border-t border-[#D9B15F]/40">
                <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs text-[#FCF7F2]/70">{posTotalQty} items selected</div>
                    <div className="font-display text-2xl font-extrabold tabular-nums">{formatRM(posTotalSen)}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPosCart({})}
                      className="rounded-full border border-[#FCF7F2]/30 px-3.5 py-2.5 text-xs font-bold hover:bg-[#FCF7F2]/10 cursor-pointer"
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      disabled={posBusy}
                      onClick={() => handlePosSale('cash')}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#4D7258] text-white px-4 py-2.5 text-xs sm:text-sm font-extrabold hover:brightness-110 cursor-pointer"
                    >
                      <Banknote className="w-4 h-4" />
                      <span>Cash Paid</span>
                    </button>
                    <button
                      type="button"
                      disabled={posBusy}
                      onClick={() => handlePosSale('duitnow_qr')}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#D9B15F] text-[#1B365D] px-4 py-2.5 text-xs sm:text-sm font-extrabold hover:brightness-105 cursor-pointer"
                    >
                      <QrCode className="w-4 h-4" />
                      <span>DuitNow Paid</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: KIDS EARNINGS & PIGGY BANK */}
        {tab === 'earnings' && (
          <div className="space-y-5">
            <div className="rounded-3xl bg-gradient-to-br from-[#1B365D] to-[#284C7E] text-[#FCF7F2] p-6 sm:p-8 shadow-lg space-y-4">
              <div className="flex items-center gap-2 text-[#E8C677] text-xs font-extrabold uppercase tracking-widest">
                <Sparkles className="w-4 h-4" />
                <span>Aulia &amp; Ammara&apos;s Live Earnings Piggy Bank</span>
              </div>
              <div className="font-display text-4xl sm:text-5xl font-extrabold tabular-nums">
                {formatRM(summary.paid_revenue_sen)}
              </div>
              <p className="text-xs sm:text-sm text-[#FCF7F2]/80">
                Confirmed Paid Revenue · Pending Pre-Orders: <strong>{formatRM(summary.pending_revenue_sen)}</strong> ·
                Total Treats Sold: <strong>{summary.total_treats_sold}</strong>
              </p>
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-xs font-bold">
                  <span>Goal: RM{settingsForm.revenue_goal_rm || 300}</span>
                  <span>{revPct}%</span>
                </div>
                <div className="w-full h-3 rounded-full bg-[#FCF7F2]/20 overflow-hidden">
                  <div className="h-full bg-[#D9B15F] rounded-full transition-all" style={{ width: `${Math.max(3, revPct)}%` }} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-[#FFFDF9] border border-[#1B365D]/12 p-5">
                <div className="text-xs font-bold text-[#1B365D]/60">Cash Collected</div>
                <div className="font-display text-2xl font-extrabold text-[#4D7258] mt-1">{formatRM(summary.cash_sen)}</div>
              </div>
              <div className="rounded-2xl bg-[#FFFDF9] border border-[#1B365D]/12 p-5">
                <div className="text-xs font-bold text-[#1B365D]/60">DuitNow QR Collected</div>
                <div className="font-display text-2xl font-extrabold text-[#1B365D] mt-1">{formatRM(summary.duitnow_sen)}</div>
              </div>
              <div className="rounded-2xl bg-[#FFFDF9] border border-[#1B365D]/12 p-5">
                <div className="text-xs font-bold text-[#1B365D]/60">Active Orders</div>
                <div className="font-display text-2xl font-extrabold text-[#D46A84] mt-1">{summary.total_orders}</div>
              </div>
            </div>

            {summary.top_products.length > 0 && (
              <div className="rounded-2xl bg-[#FFFDF9] border border-[#1B365D]/12 p-5 space-y-3">
                <h3 className="font-display text-lg font-bold">Top Selling Treats</h3>
                <div className="space-y-2">
                  {summary.top_products.map((tp) => (
                    <div key={tp.name_en} className="flex items-center justify-between text-sm py-1.5 border-b border-[#1B365D]/8 last:border-0">
                      <span className="font-semibold">{tp.name_en}</span>
                      <span className="font-bold text-[#4D7258] tabular-nums">
                        {tp.qty} sold · {formatRM(tp.revenue_sen)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: ORDERS QUEUE */}
        {tab === 'orders' && (
          <div className="space-y-3">
            {orders.length === 0 ? (
              <div className="rounded-2xl bg-[#FFFDF9] border border-[#1B365D]/12 p-8 text-center text-sm text-[#1B365D]/70">
                No orders yet. Pre-orders and walk-in POS sales will appear here in real time.
              </div>
            ) : (
              orders.map((o) => (
                <div key={o.id} className="rounded-2xl bg-[#FFFDF9] border border-[#1B365D]/12 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-display font-extrabold text-base">{o.id}</span>
                      <span className="ml-2 text-xs font-bold text-[#1B365D]/70">
                        {o.customer_name} {o.customer_phone ? `· ${o.customer_phone}` : ''}
                      </span>
                      <div className="text-[11px] text-[#1B365D]/60">
                        {o.source === 'booth_pos' ? 'Walk-In POS' : `Pre-Order · Pickup: ${o.pickup_slot}`} ·{' '}
                        {o.payment_method === 'duitnow_qr' ? 'DuitNow QR' : 'Cash'}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
                          o.payment_status === 'paid'
                            ? 'bg-[#4D7258]/15 text-[#4D7258]'
                            : 'bg-[#D9B15F]/25 text-[#8A6318]'
                        }`}
                      >
                        {o.payment_status.toUpperCase()}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
                          o.fulfillment_status === 'collected'
                            ? 'bg-[#1B365D]/12 text-[#1B365D]'
                            : o.fulfillment_status === 'cancelled'
                            ? 'bg-[#B84A5E]/15 text-[#B84A5E]'
                            : 'bg-[#FBE9E7] text-[#D46A84]'
                        }`}
                      >
                        {o.fulfillment_status.toUpperCase()}
                      </span>
                      <span className="font-extrabold text-sm tabular-nums">{formatRM(o.total_sen)}</span>
                    </div>
                  </div>

                  <div className="text-xs text-[#1B365D]/80 space-y-1 bg-[#FCF7F2] rounded-xl p-3">
                    {o.items.map((it) => (
                      <div key={it.id} className="flex justify-between">
                        <span>
                          <strong>{it.quantity}×</strong> {it.product_name_en}
                        </span>
                        <span className="tabular-nums">{formatRM(it.subtotal_sen)}</span>
                      </div>
                    ))}
                    {o.gift_note && <div className="pt-1 text-[#D46A84] font-semibold">Gift Note: &ldquo;{o.gift_note}&rdquo;</div>}
                  </div>

                  {o.fulfillment_status !== 'cancelled' && (
                    <div className="flex flex-wrap gap-2">
                      {o.payment_status !== 'paid' && (
                        <button
                          type="button"
                          onClick={() => updateOrder(o.id, { payment_status: 'paid' })}
                          className="inline-flex items-center gap-1 rounded-full bg-[#4D7258] text-white px-3.5 py-1.5 text-xs font-bold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Mark Paid</span>
                        </button>
                      )}
                      {o.fulfillment_status !== 'collected' && (
                        <button
                          type="button"
                          onClick={() => updateOrder(o.id, { payment_status: 'paid', fulfillment_status: 'collected' })}
                          className="inline-flex items-center gap-1 rounded-full bg-[#1B365D] text-[#FCF7F2] px-3.5 py-1.5 text-xs font-bold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Mark Collected</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => updateOrder(o.id, { fulfillment_status: 'cancelled' })}
                        className="inline-flex items-center gap-1 rounded-full border border-[#B84A5E]/35 text-[#B84A5E] px-3.5 py-1.5 text-xs font-bold hover:bg-[#B84A5E]/10 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Cancel &amp; Restock</span>
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 4: MENU, STOCK & PHOTO UPLOAD */}
        {tab === 'menu' && (
          <div className="space-y-3">
            {products.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl bg-[#FFFDF9] border border-[#1B365D]/12 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <img src={p.image_url} alt={p.name_en} className="w-16 h-16 rounded-xl object-cover bg-[#FBE9E7]" />
                  <div>
                    <div className="font-bold text-sm">{p.name_en}</div>
                    <div className="text-xs text-[#1B365D]/60">{p.name_bm}</div>
                    <label className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#D46A84] hover:underline cursor-pointer">
                      <Upload className="w-3 h-3" />
                      <span>{uploadingSlot === `product-${p.id}` ? 'Uploading...' : 'Swap Real Photo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0]
                          if (f) handleUploadImage(`product-${p.id}`, f, p.id)
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <span>RM</span>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      defaultValue={(p.price_sen / 100).toFixed(2)}
                      onBlur={(e) => {
                        const sen = Math.round(Number(e.target.value) * 100)
                        if (Number.isFinite(sen) && sen !== p.price_sen) updateProduct(p.id, { price_sen: sen })
                      }}
                      className="w-20 rounded-xl bg-[#FCF7F2] border border-[#1B365D]/20 px-2.5 py-1.5 font-mono text-xs"
                    />
                  </div>

                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <span>Stock</span>
                    <input
                      type="number"
                      min="0"
                      defaultValue={p.stock}
                      onBlur={(e) => {
                        const st = Math.max(0, Math.round(Number(e.target.value)))
                        if (Number.isFinite(st) && st !== p.stock) updateProduct(p.id, { stock: st })
                      }}
                      className="w-16 rounded-xl bg-[#FCF7F2] border border-[#1B365D]/20 px-2.5 py-1.5 font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => updateProduct(p.id, { stock: p.stock + 10 })}
                      className="inline-flex items-center gap-0.5 rounded-full bg-[#4D7258]/15 text-[#4D7258] px-2.5 py-1 text-[11px] font-bold cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      10
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => updateProduct(p.id, { is_active: p.is_active ? 0 : 1 })}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold cursor-pointer ${
                      p.is_active ? 'bg-[#1B365D] text-[#FCF7F2]' : 'bg-[#1B365D]/15 text-[#1B365D]/60'
                    }`}
                  >
                    {p.is_active ? 'Visible' : 'Hidden'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 5: SETTINGS & DUITNOW QR UPLOAD */}
        {tab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="rounded-3xl bg-[#FFFDF9] border border-[#1B365D]/12 p-6 space-y-5 max-w-2xl">
            <h2 className="font-display text-xl font-extrabold">Pop-Up Booth Settings &amp; DuitNow QR</h2>

            {/* DuitNow QR Upload */}
            <div className="rounded-2xl bg-[#FCF7F2] border border-[#1B365D]/12 p-4 flex flex-col sm:flex-row items-center gap-4">
              {settingsForm.duitnow_qr_url ? (
                <img
                  src={settingsForm.duitnow_qr_url}
                  alt="DuitNow QR"
                  className="w-32 h-32 object-contain rounded-xl bg-white border border-[#1B365D]/10 p-1.5"
                />
              ) : (
                <div className="w-32 h-32 rounded-xl bg-[#FBE9E7] border border-dashed border-[#D46A84] flex items-center justify-center text-center text-[11px] font-bold text-[#1B365D]/60 p-2">
                  No DuitNow QR uploaded yet
                </div>
              )}
              <div className="space-y-2 text-center sm:text-left">
                <div className="text-sm font-bold">DuitNow QR Image</div>
                <p className="text-xs text-[#1B365D]/70">Upload your DuitNow QR screenshot so customers can scan &amp; pay at checkout.</p>
                <label className="inline-flex items-center gap-1.5 rounded-full bg-[#1B365D] text-[#FCF7F2] px-4 py-2 text-xs font-bold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingSlot === 'duitnow-qr' ? 'Uploading...' : 'Upload DuitNow QR'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f) handleUploadImage('duitnow-qr', f)
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1">Venue (English)</label>
                <input
                  type="text"
                  value={settingsForm.venue_en || ''}
                  onChange={(e) => setSettingsForm((s) => ({ ...s, venue_en: e.target.value }))}
                  className="w-full rounded-xl bg-[#FCF7F2] border border-[#1B365D]/20 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Venue (Bahasa Melayu)</label>
                <input
                  type="text"
                  value={settingsForm.venue_bm || ''}
                  onChange={(e) => setSettingsForm((s) => ({ ...s, venue_bm: e.target.value }))}
                  className="w-full rounded-xl bg-[#FCF7F2] border border-[#1B365D]/20 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Booth Hours (31 Dec 2026)</label>
                <input
                  type="text"
                  value={settingsForm.booth_hours || ''}
                  onChange={(e) => setSettingsForm((s) => ({ ...s, booth_hours: e.target.value }))}
                  className="w-full rounded-xl bg-[#FCF7F2] border border-[#1B365D]/20 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">WhatsApp Order Number (e.g. 60123456789)</label>
                <input
                  type="text"
                  value={settingsForm.whatsapp_number || ''}
                  onChange={(e) => setSettingsForm((s) => ({ ...s, whatsapp_number: e.target.value }))}
                  placeholder="601XXXXXXXX"
                  className="w-full rounded-xl bg-[#FCF7F2] border border-[#1B365D]/20 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Public Treats Goal (qty)</label>
                <input
                  type="number"
                  value={settingsForm.treats_goal || '100'}
                  onChange={(e) => setSettingsForm((s) => ({ ...s, treats_goal: e.target.value }))}
                  className="w-full rounded-xl bg-[#FCF7F2] border border-[#1B365D]/20 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Private Kids Earnings Goal (RM)</label>
                <input
                  type="number"
                  value={settingsForm.revenue_goal_rm || '300'}
                  onChange={(e) => setSettingsForm((s) => ({ ...s, revenue_goal_rm: e.target.value }))}
                  className="w-full rounded-xl bg-[#FCF7F2] border border-[#1B365D]/20 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Parent Booth PIN</label>
                <input
                  type="text"
                  value={settingsForm.booth_pin || '2026'}
                  onChange={(e) => setSettingsForm((s) => ({ ...s, booth_pin: e.target.value }))}
                  className="w-full rounded-xl bg-[#FCF7F2] border border-[#1B365D]/20 px-3 py-2 text-sm font-mono"
                />
              </div>
              <div className="flex items-center gap-2 pt-5">
                <input
                  id="showPubRev"
                  type="checkbox"
                  checked={settingsForm.show_public_revenue === 'true'}
                  onChange={(e) =>
                    setSettingsForm((s) => ({ ...s, show_public_revenue: e.target.checked ? 'true' : 'false' }))
                  }
                  className="w-4 h-4 accent-[#1B365D]"
                />
                <label htmlFor="showPubRev" className="text-xs font-bold">
                  Show RM revenue publicly on homepage
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="rounded-full bg-[#1B365D] text-[#FCF7F2] px-6 py-3 text-sm font-extrabold hover:bg-[#132847] cursor-pointer"
            >
              {savingSettings ? 'Saving...' : 'Save Booth Settings'}
            </button>
          </form>
        )}
      </main>
    </div>
  )
}
