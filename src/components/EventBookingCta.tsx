import React from 'react'
import { MessageCircle, Sparkles } from 'lucide-react'
import type { Lang, StorefrontSettings } from '../types'
import { t } from '../i18n/translations'

interface Props {
  lang: Lang
  settings: StorefrontSettings
}

export const EventBookingCta: React.FC<Props> = ({ lang, settings }) => {
  const c = t(lang)
  const rawPhone = (settings.whatsapp_number || '60106190000').replace(/[^\d]/g, '')
  const cleanPhone = rawPhone.startsWith('0') ? `6${rawPhone}` : rawPhone
  const encodedText = encodeURIComponent(c.ctaEventsWaPrefill)
  const waHref = cleanPhone ? `https://wa.me/${cleanPhone}?text=${encodedText}` : `https://wa.me/?text=${encodedText}`

  return (
    <section className="patisserie-stripes border-t border-[#1B365D]/10 py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#FFFDF9] border border-[#1B365D]/15 shadow-lg p-7 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-7">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FBE9E7] border border-[#D46A84]/25 px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.14em] text-[#D46A84]">
              <Sparkles className="w-3.5 h-3.5 text-[#D9B15F]" />
              <span>{c.ctaEventsEyebrow}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1B365D] leading-tight tracking-tight">
              {c.ctaEventsTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#1B365D]/80 leading-relaxed">{c.ctaEventsSub}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              {[c.ctaEventsPill1, c.ctaEventsPill2, c.ctaEventsPill3].map((pill) => (
                <span
                  key={pill}
                  className="rounded-full bg-[#FCF7F2] border border-[#1B365D]/12 px-3.5 py-1 text-xs font-bold text-[#1B365D]"
                >
                  {pill}
                </span>
              ))}
            </div>
          </div>

          <div className="shrink-0">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full bg-[#25D366] text-[#0E2F1B] px-6 sm:px-7 py-4 text-sm sm:text-base font-extrabold shadow-md hover:brightness-95 active:scale-[0.98] transition-all"
            >
              <MessageCircle className="w-5 h-5 shrink-0" />
              <span>{c.ctaEventsBtn}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
