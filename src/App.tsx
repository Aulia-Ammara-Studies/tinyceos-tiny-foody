import React, { useEffect, useMemo, useState } from 'react'
import { ShoppingBag } from 'lucide-react'
import type { CartItem, Lang, OrderConfirmation, Product, StorefrontPayload } from './types'
import { formatRM } from './types'
import { Navbar } from './components/Navbar'
import { HeroSection } from './components/HeroSection'
import { MenuSection } from './components/MenuSection'
import { StorySection } from './components/StorySection'
import { CartDrawer } from './components/CartDrawer'
import { EventBookingCta } from './components/EventBookingCta'
import { Footer } from './components/Footer'
import { BoothDashboard } from './pages/BoothDashboard'

const DEFAULT_SETTINGS = {
  venue_en: 'The Atmosphere, Seri Kembangan',
  venue_bm: 'The Atmosphere, Seri Kembangan',
  event_date_iso: '2026-12-31T16:00:00+08:00',
  booth_hours: '4:00 PM – 11:00 PM MYT',
  pickup_slots_list: ['4:30 PM – 6:00 PM', '6:00 PM – 8:00 PM', '8:00 PM – 10:00 PM', 'Walk-in / Anytime'],
  whatsapp_number: '60106190000',
  treats_goal: '100',
  revenue_goal_rm: '300',
  show_public_revenue: 'false',
  duitnow_qr_url: '',
  announcement_en: 'Official Launching of Tiny Foody · 31 Dec 2026 at The Atmosphere, Seri Kembangan — Pre-Orders Open!',
  announcement_bm: 'Pelancaran Rasmi Perniagaan Tiny Foody · 31 Dis 2026 di The Atmosphere, Seri Kembangan — Pra-Tempahan Dibuka!',
}

export function App() {
  const isBooth = typeof window !== 'undefined' && window.location.pathname.startsWith('/booth')

  if (isBooth) {
    return <BoothDashboard />
  }

  return <Storefront />
}

const Storefront: React.FC = () => {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem('tf_lang')
      return saved === 'bm' ? 'bm' : 'en'
    } catch {
      return 'en'
    }
  })

  const [data, setData] = useState<StorefrontPayload | null>(null)
  const [cartMap, setCartMap] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem('tf_cart')
      return raw ? (JSON.parse(raw) as Record<string, number>) : {}
    } catch {
      return {}
    }
  })
  const [cartOpen, setCartOpen] = useState(false)

  async function fetchStorefront() {
    try {
      const res = await fetch('/api/storefront')
      const json = (await res.json()) as StorefrontPayload
      if (json.ok) setData(json)
    } catch {
      // keep existing state
    }
  }

  useEffect(() => {
    fetchStorefront()
  }, [])

  function handleToggleLang(next: Lang) {
    setLang(next)
    try {
      localStorage.setItem('tf_lang', next)
    } catch {
      // ignore
    }
  }

  function persistCart(next: Record<string, number>) {
    setCartMap(next)
    try {
      localStorage.setItem('tf_cart', JSON.stringify(next))
    } catch {
      // ignore
    }
  }

  function handleAdd(product: Product) {
    const cur = cartMap[product.id] || 0
    if (cur >= product.stock) return
    persistCart({ ...cartMap, [product.id]: cur + 1 })
  }

  function handleUpdateQty(productId: string, delta: number) {
    const cur = cartMap[productId] || 0
    const nextQty = cur + delta
    const next = { ...cartMap }
    if (nextQty <= 0) {
      delete next[productId]
    } else {
      const prod = (data?.products || []).find((p) => p.id === productId)
      next[productId] = prod ? Math.min(prod.stock, nextQty) : nextQty
    }
    persistCart(next)
  }

  function handleOrderSuccess(_order: OrderConfirmation) {
    persistCart({})
    fetchStorefront()
  }

  const products = data?.products || []
  const settings = data?.settings || DEFAULT_SETTINGS
  const progress = data?.progress || {
    treats_sold: 0,
    orders_count: 0,
    treats_goal: 100,
    revenue_goal_rm: 300,
    show_public_revenue: false,
  }

  const cartItems: CartItem[] = useMemo(() => {
    return Object.entries(cartMap)
      .map(([pid, qty]) => {
        const product = products.find((p) => p.id === pid)
        return product && qty > 0 ? { product, quantity: Math.min(qty, product.stock) } : null
      })
      .filter((x): x is CartItem => x !== null && x.quantity > 0)
  }, [cartMap, products])

  const cartCount = cartItems.reduce((sum, it) => sum + it.quantity, 0)
  const cartTotalSen = cartItems.reduce((sum, it) => sum + it.product.price_sen * it.quantity, 0)
  const giftCardProduct = products.find((p) => p.id === 'gift-note-card')
  const announcement = lang === 'bm' ? settings.announcement_bm : settings.announcement_en

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF7F2] text-[#1B365D]">
      <Navbar
        lang={lang}
        onToggleLang={handleToggleLang}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        announcement={announcement}
      />

      <main className="flex-1">
        <HeroSection lang={lang} settings={settings} progress={progress} />
        <StorySection lang={lang} />
        <MenuSection
          lang={lang}
          products={products}
          cartMap={cartMap}
          onAdd={handleAdd}
          onUpdateQty={handleUpdateQty}
        />
        <EventBookingCta lang={lang} settings={settings} />
      </main>

      <Footer lang={lang} settings={settings} />

      {/* Mobile Floating Cart Pill when items in bag */}
      {cartCount > 0 && !cartOpen && (
        <div className="fixed bottom-4 inset-x-4 sm:hidden z-40">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="w-full flex items-center justify-between rounded-full bg-[#1B365D] text-[#FCF7F2] px-5 py-3.5 shadow-xl border border-[#D9B15F]/50 cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 text-sm font-bold">
              <ShoppingBag className="w-4 h-4 text-[#D9B15F]" />
              <span>
                {cartCount} {lang === 'bm' ? 'item dalam beg' : 'items in bag'}
              </span>
            </span>
            <span className="font-extrabold text-sm tabular-nums">{formatRM(cartTotalSen)} →</span>
          </button>
        </div>
      )}

      <CartDrawer
        lang={lang}
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        giftCardProduct={giftCardProduct}
        settings={settings}
        onUpdateQty={handleUpdateQty}
        onAddProduct={handleAdd}
        onOrderSuccess={handleOrderSuccess}
      />
    </div>
  )
}

export default App
