import React from 'react'
import { PiggyBank, HeartHandshake, Gift } from 'lucide-react'
import type { Lang } from '../types'
import { t } from '../i18n/translations'

interface Props {
  lang: Lang
}

export const StorySection: React.FC<Props> = ({ lang }) => {
  const c = t(lang)

  return (
    <section id="story" className="py-14 sm:py-20 bg-[#FFFDF9] border-t border-[#1B365D]/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Story Intro + Real Family Journey Photos */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#D46A84]">{c.storyEyebrow}</p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1B365D] leading-tight tracking-tight">
              {c.storyTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#1B365D]/80 leading-relaxed">{c.storyP1}</p>
            <p className="text-sm sm:text-base text-[#1B365D]/80 leading-relaxed">{c.storyP2}</p>
            <p className="text-sm sm:text-base font-semibold text-[#1B365D] leading-relaxed">{c.storyP3}</p>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-3.5 sm:gap-4">
            <div className="overflow-hidden rounded-3xl border border-[#1B365D]/10 shadow-md aspect-[3/4]">
              <img
                src="/images/founders/aulia-pretend-shop.jpg"
                alt="Aulia role-playing at a pretend market shop holding handmade felt flowers"
                loading="lazy"
                data-source="client"
                data-subject="Aulia pretend shop"
                className="w-full h-full object-cover object-top hover:scale-[1.03] transition-transform duration-500"
              />
            </div>
            <div className="overflow-hidden rounded-3xl border border-[#1B365D]/10 shadow-md aspect-[3/4] mt-6 bg-[#FBE9E7]">
              <img
                src="/images/founders/aulia-ammara-together.jpg"
                alt="Aulia and Ammara smiling together with chocolate ice cream cups"
                loading="lazy"
                data-source="client"
                data-subject="Aulia and Ammara co-founders"
                className="w-full h-full object-cover object-center hover:scale-[1.03] transition-transform duration-500"
              />
            </div>
          </div>
        </div>

        {/* Meet the Two Tiny CEOs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Aulia (5) */}
          <div className="rounded-3xl bg-[#FCF7F2] border border-[#1B365D]/12 p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            <div className="sm:col-span-5 overflow-hidden rounded-2xl aspect-[4/5] bg-[#FBE9E7]">
              <img
                src="/images/founders/aulia-portrait.jpg"
                alt="Aulia, age 5, Co-Founder of Tiny Foody"
                loading="lazy"
                data-source="client"
                data-subject="Aulia portrait"
                className="w-full h-full object-cover object-top hover:scale-[1.03] transition-transform duration-500"
              />
            </div>
            <div className="sm:col-span-7 space-y-2">
              <span className="inline-block rounded-full bg-[#1B365D] text-[#FCF7F2] px-3 py-1 text-[11px] font-bold">
                {c.auliaRole}
              </span>
              <h3 className="font-display text-2xl font-extrabold text-[#1B365D]">{c.auliaName}</h3>
              <p className="text-sm text-[#1B365D]/80 leading-relaxed">{c.auliaBio}</p>
            </div>
          </div>

          {/* Ammara (3) */}
          <div className="rounded-3xl bg-[#FCF7F2] border border-[#1B365D]/12 p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            <div className="sm:col-span-5 overflow-hidden rounded-2xl aspect-[4/5] bg-[#FBE9E7]">
              <img
                src="/images/founders/ammara-portrait.jpg"
                alt="Ammara, age 3, Co-Founder of Tiny Foody smiling beside a sprinkle cake"
                loading="lazy"
                data-source="client"
                data-subject="Ammara portrait"
                className="w-full h-full object-cover object-top hover:scale-[1.03] transition-transform duration-500"
              />
            </div>
            <div className="sm:col-span-7 space-y-2">
              <span className="inline-block rounded-full bg-[#D46A84] text-[#FFFDF9] px-3 py-1 text-[11px] font-bold">
                {c.ammaraRole}
              </span>
              <h3 className="font-display text-2xl font-extrabold text-[#1B365D]">{c.ammaraName}</h3>
              <p className="text-sm text-[#1B365D]/80 leading-relaxed">{c.ammaraBio}</p>
            </div>
          </div>
        </div>

        {/* Save · Spend · Share Kids Money Jar */}
        <div className="rounded-3xl gingham-accent border border-[#1B365D]/15 p-6 sm:p-8 lg:p-10 space-y-6">
          <div className="max-w-2xl space-y-1.5">
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1B365D]">{c.moneyJarTitle}</h3>
            <p className="text-sm sm:text-base text-[#1B365D]/80">{c.moneyJarSub}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-[#FFFDF9] border border-[#1B365D]/12 p-5 space-y-2 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-[#4D7258]/15 text-[#4D7258] flex items-center justify-center">
                <PiggyBank className="w-5 h-5" />
              </div>
              <h4 className="font-display text-lg font-bold text-[#1B365D]">{c.jarSaveTitle}</h4>
              <p className="text-xs sm:text-sm text-[#1B365D]/75 leading-relaxed">{c.jarSaveDesc}</p>
            </div>
            <div className="rounded-2xl bg-[#FFFDF9] border border-[#1B365D]/12 p-5 space-y-2 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-[#D9B15F]/20 text-[#9B7322] flex items-center justify-center">
                <Gift className="w-5 h-5" />
              </div>
              <h4 className="font-display text-lg font-bold text-[#1B365D]">{c.jarSpendTitle}</h4>
              <p className="text-xs sm:text-sm text-[#1B365D]/75 leading-relaxed">{c.jarSpendDesc}</p>
            </div>
            <div className="rounded-2xl bg-[#FFFDF9] border border-[#1B365D]/12 p-5 space-y-2 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-[#D46A84]/15 text-[#D46A84] flex items-center justify-center">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <h4 className="font-display text-lg font-bold text-[#1B365D]">{c.jarShareTitle}</h4>
              <p className="text-xs sm:text-sm text-[#1B365D]/75 leading-relaxed">{c.jarShareDesc}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
