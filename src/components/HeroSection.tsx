import React, { useEffect, useState } from 'react'
import { Calendar, Clock, MapPin, ArrowDown, Sparkles } from 'lucide-react'
import type { Lang, StorefrontProgress, StorefrontSettings } from '../types'
import { formatRM } from '../types'
import { t } from '../i18n/translations'
import { TinyFoodyCrest } from './TinyFoodyCrest'

interface Props {
  lang: Lang
  settings: StorefrontSettings
  progress: StorefrontProgress
}

function getCountdown(targetIso: string) {
  const target = Date.parse(targetIso || '2026-12-31T16:00:00+08:00')
  const diff = Math.max(0, (Number.isFinite(target) ? target : Date.now()) - Date.now())
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24)
  const mins = Math.floor((diff / (1000 * 60)) % 60)
  const secs = Math.floor((diff / 1000) % 60)
  return { diff, days, hours, mins, secs }
}

export const HeroSection: React.FC<Props> = ({ lang, settings, progress }) => {
  const c = t(lang)
  const [cd, setCd] = useState(() => getCountdown(settings.event_date_iso))

  useEffect(() => {
    const id = setInterval(() => setCd(getCountdown(settings.event_date_iso)), 1000)
    return () => clearInterval(id)
  }, [settings.event_date_iso])

  const goalPct = Math.min(100, Math.round((progress.treats_sold / Math.max(1, progress.treats_goal)) * 100))
  const venue = lang === 'bm' ? settings.venue_bm : settings.venue_en

  return (
    <section id="top" className="relative overflow-hidden">
      {/* Blush & Cream Striped Patisserie Hero Canvas */}
      <div className="patisserie-stripes border-b border-[#1B365D]/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Editorial Column */}
            <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#FFFDF9] border border-[#1B365D]/15 px-3.5 py-1.5 text-xs font-bold tracking-wide text-[#1B365D] shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-[#D9B15F]" />
                <span>{c.heroEyebrow}</span>
              </div>

              <div className="flex justify-center lg:justify-start">
                <TinyFoodyCrest />
              </div>

              <div className="space-y-2.5">
                <p className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.16em] text-[#D46A84]">
                  {c.heroTagline}
                </p>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-[#1B365D] leading-[1.12] tracking-tight">
                  {c.heroTitle}
                </h1>
                <p className="text-sm sm:text-base text-[#1B365D]/80 leading-relaxed max-w-xl mx-auto lg:mx-0">
                  {c.heroSub}
                </p>
              </div>

              {/* Countdown Bar */}
              <div className="inline-flex flex-col items-center lg:items-start gap-2 pt-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#1B365D]/70">
                  {cd.diff === 0 ? c.countdownLive : c.countdownTitle}
                </span>
                <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
                  {[
                    { val: cd.days, label: c.days },
                    { val: cd.hours, label: c.hours },
                    { val: cd.mins, label: c.mins },
                    { val: cd.secs, label: c.secs },
                  ].map((unit) => (
                    <div
                      key={unit.label}
                      className="min-w-[64px] sm:min-w-[72px] rounded-xl bg-[#FFFDF9] border border-[#1B365D]/15 px-2.5 py-2 text-center shadow-xs"
                    >
                      <div className="font-display text-xl sm:text-2xl font-extrabold text-[#1B365D] tabular-nums leading-none">
                        {String(unit.val).padStart(2, '0')}
                      </div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#1B365D]/60 mt-1">
                        {unit.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Primary CTAs */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
                <a
                  href="#menu"
                  className="inline-flex items-center gap-2 rounded-full bg-[#1B365D] text-[#FCF7F2] px-6 py-3.5 text-sm font-bold shadow-md hover:bg-[#132847] active:scale-[0.98] transition-all"
                >
                  <span>{c.ctaBrowse}</span>
                  <ArrowDown className="w-4 h-4" />
                </a>
                <a
                  href="#story"
                  className="inline-flex items-center gap-2 rounded-full bg-[#FFFDF9] text-[#1B365D] border-2 border-[#1B365D]/20 px-6 py-3.5 text-sm font-bold hover:border-[#1B365D] active:scale-[0.98] transition-all"
                >
                  {c.ctaStory}
                </a>
              </div>
            </div>

            {/* Right Real Photography Composition */}
            <div className="lg:col-span-6">
              <div className="relative mx-auto max-w-lg lg:max-w-none">
                <div className="grid grid-cols-12 gap-3 sm:gap-4 items-end">
                  {/* Primary Real Photo: Aulia & Ammara Together */}
                  <div className="col-span-7 overflow-hidden rounded-3xl border-4 border-[#FFFDF9] shadow-xl bg-[#FFFDF9] aspect-[4/5]">
                    <img
                      src="/images/founders/aulia-ammara-icecream.jpg"
                      alt="Aulia and Ammara smiling together with chocolate ice cream cups"
                      data-source="client"
                      data-subject="Aulia and Ammara founders"
                      className="w-full h-full object-cover object-center hover:scale-[1.03] transition-transform duration-500"
                    />
                  </div>

                  {/* Secondary Column: Real RM2 Mini Cookies Boat + Mama & Girls */}
                  <div className="col-span-5 flex flex-col gap-3 sm:gap-4">
                    <div className="overflow-hidden rounded-3xl border-4 border-[#FFFDF9] shadow-lg bg-[#FFFDF9] aspect-square">
                      <img
                        src="/images/products/mini-cookies-boat.jpg"
                        alt="Drizzled mini cookies with rainbow sprinkles in a gingham kraft boat"
                        data-source="client"
                        data-subject="Drizzled mini cookies RM2"
                        className="w-full h-full object-cover object-bottom hover:scale-[1.03] transition-transform duration-500"
                      />
                    </div>
                    <div className="overflow-hidden rounded-3xl border-4 border-[#FFFDF9] shadow-lg bg-[#FFFDF9] aspect-[4/5]">
                      <img
                        src="/images/founders/mama-aulia-ammara.jpg"
                        alt="Aulia and Ammara with Mama in matching blush and cream bow outfits"
                        data-source="client"
                        data-subject="Aulia Ammara and Mama"
                        className="w-full h-full object-cover object-top hover:scale-[1.03] transition-transform duration-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pop-Up Info & Live Treats Goal Strip */}
      <div id="popup-info" className="bg-[#FFFDF9] border-b border-[#1B365D]/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            {/* Event Details */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="flex items-start gap-2.5 rounded-2xl bg-[#FCF7F2] border border-[#1B365D]/10 p-3.5">
                <Calendar className="w-4 h-4 text-[#D46A84] shrink-0 mt-0.5" />
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#1B365D]/60">{c.eventDateLabel}</div>
                  <div className="text-xs sm:text-sm font-bold text-[#1B365D] mt-0.5">{c.eventDateVal}</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-2xl bg-[#FCF7F2] border border-[#1B365D]/10 p-3.5">
                <Clock className="w-4 h-4 text-[#D46A84] shrink-0 mt-0.5" />
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#1B365D]/60">{c.eventHoursLabel}</div>
                  <div className="text-xs sm:text-sm font-bold text-[#1B365D] mt-0.5">{settings.booth_hours}</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-2xl bg-[#FCF7F2] border border-[#1B365D]/10 p-3.5">
                <MapPin className="w-4 h-4 text-[#D46A84] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#1B365D]/60">{c.eventVenueLabel}</div>
                  <div className="text-xs sm:text-sm font-bold text-[#1B365D] mt-0.5 leading-snug">{venue}</div>
                </div>
              </div>
            </div>

            {/* Public Treats Sold Goal Progress Bar */}
            <div className="lg:col-span-5 rounded-2xl bg-[#FBE9E7]/70 border border-[#D46A84]/25 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#1B365D]">{c.goalTitle}</span>
                <span className="text-xs font-extrabold text-[#D46A84] tabular-nums">{goalPct}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#FFFDF9] overflow-hidden border border-[#1B365D]/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#D46A84] to-[#1B365D] transition-all duration-500"
                  style={{ width: `${Math.max(4, goalPct)}%` }}
                />
              </div>
              <div className="flex items-center justify-between gap-2 text-xs text-[#1B365D]/80">
                <span className="font-semibold tabular-nums">
                  <strong className="text-[#1B365D]">{progress.treats_sold}</strong> {c.goalOf} {progress.treats_goal}{' '}
                  {c.goalTreatsUnit}
                </span>
                {progress.show_public_revenue && progress.revenue_sen !== undefined && (
                  <span className="font-bold text-[#4D7258] tabular-nums">
                    {c.goalRevenueLabel}: {formatRM(progress.revenue_sen)}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#1B365D]/70 leading-snug">{c.goalSupport}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
