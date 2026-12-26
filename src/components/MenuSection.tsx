import React, { useMemo, useState } from 'react'
import { Minus, Plus, Search, ShoppingBag } from 'lucide-react'
import type { Lang, Product } from '../types'
import { formatRM } from '../types'
import { t } from '../i18n/translations'

interface Props {
  lang: Lang
  products: Product[]
  cartMap: Record<string, number>
  onAdd: (product: Product) => void
  onUpdateQty: (productId: string, delta: number) => void
}

const CATEGORY_ORDER = ['all', 'cookies', 'cupcakes', 'donuts', 'cakes', 'brownies', 'drinks', 'boxes', 'addons']

export const MenuSection: React.FC<Props> = ({ lang, products, cartMap, onAdd, onUpdateQty }) => {
  const c = t(lang)
  const [selectedCat, setSelectedCat] = useState<string>('all')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return products.filter((p) => {
      if (selectedCat !== 'all' && p.category !== selectedCat) return false
      if (!q) return true
      return (
        p.name_en.toLowerCase().includes(q) ||
        p.name_bm.toLowerCase().includes(q) ||
        p.desc_en.toLowerCase().includes(q) ||
        p.desc_bm.toLowerCase().includes(q)
      )
    })
  }, [products, selectedCat, query])

  return (
    <section id="menu" className="py-12 sm:py-16 bg-[#FCF7F2] border-t border-[#1B365D]/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#D46A84]">{c.menuEyebrow}</p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1B365D] tracking-tight">
              {c.menuTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#1B365D]/75">{c.menuSub}</p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#1B365D]/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={c.searchPlaceholder}
              className="w-full rounded-full bg-[#FFFDF9] border border-[#1B365D]/20 pl-10 pr-4 py-2.5 text-sm text-[#1B365D] placeholder:text-[#1B365D]/45 focus:outline-none focus:border-[#1B365D]"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          {CATEGORY_ORDER.map((cat) => {
            const active = selectedCat === cat
            const label = cat === 'all' ? c.allCategories : c.categories[cat] || cat
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer border ${
                  active
                    ? 'bg-[#1B365D] text-[#FCF7F2] border-[#1B365D] shadow-sm'
                    : 'bg-[#FFFDF9] text-[#1B365D]/80 border-[#1B365D]/15 hover:border-[#1B365D]/40 hover:text-[#1B365D]'
                }`}
              >
                {label}
              </button>
            )
          })}
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {filtered.map((product) => {
            const name = lang === 'bm' ? product.name_bm : product.name_en
            const desc = lang === 'bm' ? product.desc_bm : product.desc_en
            const badge = lang === 'bm' ? product.badge_bm : product.badge_en
            const inCart = cartMap[product.id] || 0
            const isSoldOut = product.stock <= 0
            const lowStock = product.stock > 0 && product.stock <= 6

            return (
              <article
                key={product.id}
                className="group flex flex-col rounded-3xl bg-[#FFFDF9] border border-[#1B365D]/12 overflow-hidden shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-300"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#FBE9E7]">
                  <img
                    src={product.image_url}
                    alt={name}
                    loading="lazy"
                    data-source={product.image_url.includes('mini-cookies-boat') ? 'client' : 'stand-in'}
                    data-subject={product.name_en}
                    className={`w-full h-full object-cover transition-transform duration-500 ${
                      product.image_url.includes('mini-cookies-boat') ? 'object-bottom' : 'object-center'
                    } ${isSoldOut ? 'grayscale opacity-70' : 'group-hover:scale-[1.03]'}`}
                  />

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2 pointer-events-none">
                    {badge ? (
                      <span className="rounded-full bg-[#1B365D] text-[#FCF7F2] px-3 py-1 text-[11px] font-bold shadow-sm">
                        {badge}
                      </span>
                    ) : (
                      <span />
                    )}

                    <span className="rounded-full bg-[#FFFDF9]/95 text-[#1B365D] px-3 py-1 text-sm font-extrabold shadow-sm border border-[#1B365D]/10 tabular-nums">
                      {formatRM(product.price_sen)}
                    </span>
                  </div>

                  {isSoldOut && (
                    <div className="absolute inset-0 bg-[#1B365D]/40 flex items-center justify-center">
                      <span className="rounded-full bg-[#FFFDF9] text-[#1B365D] px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider shadow">
                        {c.soldOut}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex-1 p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-[#1B365D] leading-snug">{name}</h3>
                    </div>
                    <p className="text-xs sm:text-[13px] text-[#1B365D]/75 leading-relaxed">{desc}</p>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#1B365D]/8">
                    <span
                      className={`text-xs font-bold tabular-nums ${
                        isSoldOut ? 'text-[#B84A5E]' : lowStock ? 'text-[#C26A2D]' : 'text-[#4D7258]'
                      }`}
                    >
                      {isSoldOut ? c.soldOut : `${product.stock} ${c.left}`}
                    </span>

                    {isSoldOut ? (
                      <button
                        type="button"
                        disabled
                        className="rounded-full bg-[#1B365D]/10 text-[#1B365D]/45 px-4 py-2 text-xs font-bold cursor-not-allowed"
                      >
                        {c.soldOut}
                      </button>
                    ) : inCart > 0 ? (
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-[#1B365D] text-[#FCF7F2] p-1">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, -1)}
                          aria-label={`Remove one ${name}`}
                          className="w-7 h-7 rounded-full bg-[#FCF7F2]/15 hover:bg-[#FCF7F2]/25 flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="min-w-[22px] text-center text-xs font-extrabold tabular-nums">{inCart}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, 1)}
                          disabled={inCart >= product.stock}
                          aria-label={`Add one more ${name}`}
                          className="w-7 h-7 rounded-full bg-[#D9B15F] text-[#1B365D] hover:bg-[#E5C374] disabled:opacity-40 flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAdd(product)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#1B365D] text-[#FCF7F2] px-4 py-2 text-xs font-bold hover:bg-[#132847] active:scale-[0.97] transition-all cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>{c.addToCart}</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
