import React from 'react'
import { Lock } from 'lucide-react'
import type { Lang, StorefrontSettings } from '../types'
import { t } from '../i18n/translations'

interface Props {
  lang: Lang
  settings: StorefrontSettings
}

export const Footer: React.FC<Props> = ({ lang, settings }) => {
  const c = t(lang)
  const venue = lang === 'bm' ? settings.venue_bm : settings.venue_en

  return (
    <footer className="bg-[#1B365D] text-[#FCF7F2]">
      <div className="awning-bar h-2 w-full opacity-90" aria-hidden="true" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="font-display text-xl font-extrabold tracking-wide">TINY FOODY</div>
            <p className="text-xs sm:text-sm text-[#FCF7F2]/80">{c.footerTagline}</p>
            <p className="text-xs text-[#E8C677]">
              31 December 2026 · {settings.booth_hours} · {venue}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/booth"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#FCF7F2]/25 px-4 py-2 text-xs font-bold text-[#FCF7F2] hover:bg-[#FCF7F2]/10 transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{c.navBooth}</span>
            </a>
          </div>
        </div>

        <div className="pt-5 border-t border-[#FCF7F2]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[#FCF7F2]/60">
          <span>© 2026 Tiny CEOs · tinyceos.com</span>
          <span>{c.footerCredits}</span>
        </div>
      </div>
    </footer>
  )
}
