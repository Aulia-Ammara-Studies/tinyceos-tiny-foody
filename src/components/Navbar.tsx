import React from 'react'
import { ShoppingBag, Lock } from 'lucide-react'
import type { Lang } from '../types'
import { t } from '../i18n/translations'
import { TinyFoodyCrest } from './TinyFoodyCrest'

interface Props {
  lang: Lang
  onToggleLang: (lang: Lang) => void
  cartCount: number
  onOpenCart: () => void
  announcement?: string
}

export const Navbar: React.FC<Props> = ({ lang, onToggleLang, cartCount, onOpenCart, announcement }) => {
  const c = t(lang)

  return (
    <header className="sticky top-0 z-40 bg-[#FCF7F2]/95 backdrop-blur-md border-b border-[#1B365D]/10">
      {/* Classic Navy & Cream Patisserie Awning Top Ribbon */}
      <div className="awning-bar h-2 w-full" aria-hidden="true" />

      {announcement && (
        <div className="bg-[#1B365D] text-[#FCF7F2] text-center text-xs sm:text-[13px] font-medium py-1.5 px-4">
          <span>{announcement}</span>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <a href="#top" className="shrink-0 focus:outline-none">
          <TinyFoodyCrest compact />
        </a>

        <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#1B365D]/85">
          <a href="#menu" className="hover:text-[#D46A84] transition-colors">
            {c.navMenu}
          </a>
          <a href="#story" className="hover:text-[#D46A84] transition-colors">
            {c.navStory}
          </a>
          <a href="#popup-info" className="hover:text-[#D46A84] transition-colors">
            {c.navPopup}
          </a>
        </nav>

        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Bilingual EN | BM Switcher */}
          <div
            className="inline-flex items-center rounded-full bg-[#FBE9E7] p-0.5 border border-[#1B365D]/15 text-xs font-bold"
            role="group"
            aria-label="Language switcher"
          >
            <button
              type="button"
              onClick={() => onToggleLang('en')}
              className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                lang === 'en' ? 'bg-[#1B365D] text-[#FCF7F2]' : 'text-[#1B365D]/75 hover:text-[#1B365D]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onToggleLang('bm')}
              className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                lang === 'bm' ? 'bg-[#1B365D] text-[#FCF7F2]' : 'text-[#1B365D]/75 hover:text-[#1B365D]'
              }`}
            >
              BM
            </button>
          </div>

          {/* Parent / Booth POS Link */}
          <a
            href="/booth"
            title={c.navBooth}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#1B365D]/15 bg-[#FFFDF9] text-[#1B365D]/75 hover:text-[#1B365D] hover:border-[#1B365D]/40 transition-colors"
          >
            <Lock className="w-4 h-4" />
          </a>

          {/* Cart Button */}
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 rounded-full bg-[#1B365D] text-[#FCF7F2] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-bold shadow-sm hover:bg-[#132847] active:scale-[0.98] transition-all cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden xs:inline">{c.cart}</span>
            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#D9B15F] text-[#1B365D] text-xs font-extrabold tabular-nums">
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}
