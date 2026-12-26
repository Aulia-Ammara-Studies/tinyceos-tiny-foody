import React, { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Gift, HeartHandshake, Maximize2, Pause, PiggyBank, Play, X } from 'lucide-react'
import type { Lang } from '../types'
import { t } from '../i18n/translations'

interface Props {
  lang: Lang
}

const JOURNEY_PHOTOS = [
  { src: '/images/journey/journey-01.jpg', alt: 'Ammara and Aulia wearing custom pink chef hats and aprons mixing a bowl together' },
  { src: '/images/journey/journey-02.jpg', alt: 'Aulia and Ammara decorating pink-striped cupcake cups with rainbow sprinkles' },
  { src: '/images/journey/journey-03.jpg', alt: 'Aulia and Ammara placing chocolate chips into a chocolate bar mold together' },
  { src: '/images/journey/journey-04.jpg', alt: 'Ammara and Aulia in custom embroidered pink chef hats preparing batter together' },
  { src: '/images/journey/journey-05.jpg', alt: 'Aulia in a pink polka-dot apron and chef hat playing cashier at her pretend shop' },
  { src: '/images/journey/journey-06.jpg', alt: 'Aulia wearing an oven mitt and chef hat cooking at her play kitchen' },
  { src: '/images/journey/journey-07.jpg', alt: 'Aulia and Ammara in tiaras enjoying the mini pizzas they made' },
  { src: '/images/journey/journey-08.jpg', alt: 'Ammara rolling chocolate cookie dough with a wooden rolling pin' },
  { src: '/images/journey/journey-09.jpg', alt: 'Ammara cutting chocolate cookie dough with a pink cookie cutter' },
  { src: '/images/journey/journey-10.jpg', alt: 'Aulia and Ammara in bakery vests and hairnets at a kids baking workshop' },
  { src: '/images/journey/journey-11.jpg', alt: 'Aulia carefully cracking an egg into a mixing bowl' },
  { src: '/images/journey/journey-12.jpg', alt: 'Scooping chocolate chip cookie dough onto parchment paper' },
  { src: '/images/journey/journey-13.jpg', alt: 'Glazing and frosting practice with sweet cream glaze' },
  { src: '/images/journey/journey-14.jpg', alt: 'Carefully making popcorn in a pot at the kitchen counter' },
  { src: '/images/journey/journey-15.jpg', alt: 'Standing on a step stool pouring oil into a stainless pan' },
  { src: '/images/journey/journey-16.jpg', alt: 'Mixing batter with a spatula in a red bowl' },
  { src: '/images/journey/journey-17.jpg', alt: 'Experimenting with ingredients and flavor bottles during play cooking' },
  { src: '/images/journey/journey-18.jpg', alt: 'Aulia behind her wooden striped-awning pretend cafe stand with cash register and cake' },
  { src: '/images/journey/journey-19.jpg', alt: 'Ammara running the Sweets Cafe pretend counter' },
  { src: '/images/journey/journey-20.jpg', alt: 'Aulia and Ammara stirring a giant wok together' },
  { src: '/images/journey/journey-21.jpg', alt: 'Aulia and baby Ammara playing together at their Home Kitchen set' },
  { src: '/images/journey/journey-22.jpg', alt: 'Aulia and Ammara mixing chilled drinks together' },
  { src: '/images/journey/journey-23.jpg', alt: 'Aulia and Ammara in hairnets scooping ice cream at a kids workshop' },
  { src: '/images/journey/journey-24.jpg', alt: 'Aulia and Ammara making jelly treats together in molds' },
  { src: '/images/journey/journey-25.jpg', alt: 'Aulia filling colorful silicone gummy bear and worm molds' },
  { src: '/images/journey/journey-26.jpg', alt: 'Ammara operating the cash register at the pretend Sushi Bar' },
  { src: '/images/journey/journey-27.jpg', alt: 'Aulia and Ammara wearing aprons and hairnets at a kids burger workshop' },
  { src: '/images/journey/journey-28.jpg', alt: 'Ammara serving colorful iced drink bowls with a ladle' },
  { src: '/images/journey/journey-29.jpg', alt: 'Peeling boiled eggs carefully during kitchen prep' },
  { src: '/images/journey/journey-30.jpg', alt: 'Aulia in a white little-scientist coat creating colorful layers' },
  { src: '/images/journey/journey-31.jpg', alt: 'Playing chef at a pink pretend kitchen' },
  { src: '/images/journey/journey-32.jpg', alt: 'Baby Ammara playing at the toy kitchen sink and stove' },
  { src: '/images/journey/journey-33.jpg', alt: 'Toddler Aulia playing with her toy stove and tea set' },
  { src: '/images/journey/journey-34.jpg', alt: 'Rolling dough with a miniature wooden rolling pin' },
  { src: '/images/journey/journey-35.jpg', alt: 'Aulia and Ammara running the pretend Burger Shop counter' },
  { src: '/images/journey/journey-36.jpg', alt: 'Aulia amazed while experimenting with bright pink glaze mixture' },
]

export const StorySection: React.FC<Props> = ({ lang }) => {
  const c = t(lang)
  const [activeIdx, setActiveIdx] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const touchStartX = useRef<number | null>(null)
  const thumbStripRef = useRef<HTMLDivElement | null>(null)
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([])

  const total = JOURNEY_PHOTOS.length
  const current = JOURNEY_PHOTOS[activeIdx]

  function goPrev() {
    setActiveIdx((i) => (i - 1 + total) % total)
  }

  function goNext() {
    setActiveIdx((i) => (i + 1) % total)
  }

  // Auto-advance every 1 second (pauses while fullscreen lightbox is open or manually paused)
  useEffect(() => {
    if (lightboxOpen || isPaused) return
    const timer = setInterval(() => {
      setActiveIdx((i) => (i + 1) % total)
    }, 1000)
    return () => clearInterval(timer)
  }, [lightboxOpen, isPaused, total])

  // Horizontal-only thumbnail strip scroll (never hijacks vertical page scroll) + preload next image
  useEffect(() => {
    const strip = thumbStripRef.current
    const el = thumbRefs.current[activeIdx]
    if (strip && el) {
      const targetLeft = el.offsetLeft - strip.clientWidth / 2 + el.clientWidth / 2
      strip.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' })
    }
    const nextPhoto = JOURNEY_PHOTOS[(activeIdx + 1) % total]
    if (nextPhoto) {
      const img = new Image()
      img.src = nextPhoto.src
    }
  }, [activeIdx, total])

  useEffect(() => {
    if (!lightboxOpen) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setLightboxOpen(false)
      if (e.key === 'ArrowLeft') setActiveIdx((i) => (i - 1 + total) % total)
      if (e.key === 'ArrowRight') setActiveIdx((i) => (i + 1) % total)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightboxOpen, total])

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0]?.clientX ?? null
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current
    const diff = touchStartX.current - endX
    if (Math.abs(diff) > 40) {
      if (diff > 0) goNext()
      else goPrev()
    }
    touchStartX.current = null
  }

  return (
    <section id="story" className="py-14 sm:py-20 bg-[#FFFDF9]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        {/* Section Header */}
        <div className="max-w-3xl space-y-2.5">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#D46A84]">{c.storyEyebrow}</p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1B365D] leading-tight tracking-tight">
            {c.storyTitle}
          </h2>
        </div>

        {/* Meet the Two Tiny CEOs (Directly below FROM PRETEND SHOP TO REAL TINY CEOS) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Aulia (5) */}
          <div className="rounded-3xl bg-[#FCF7F2] border border-[#1B365D]/12 p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            <div className="sm:col-span-5 overflow-hidden rounded-2xl aspect-[4/5] bg-[#FBE9E7]">
              <img
                src="/images/founders/aulia-pretend-shop.jpg"
                alt="Aulia, age 5, CEO of Tiny Foody"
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
                alt="Ammara, age 3, CFO of Tiny Foody smiling beside a sprinkle cake"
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

        {/* Story Copy + Interactive 36-Photo Journey Carousel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1B365D] tracking-tight">
              {c.storySubheading}
            </h3>
            <p className="text-sm sm:text-base text-[#1B365D]/80 leading-relaxed">{c.storyP1}</p>
            <p className="text-sm sm:text-base text-[#1B365D]/80 leading-relaxed">{c.storyP2}</p>
            <p className="text-sm sm:text-base font-semibold text-[#1B365D] leading-relaxed">{c.storyP3}</p>
          </div>

          <div className="lg:col-span-6 space-y-3">
            {/* Main Carousel Frame */}
            <div
              className="relative h-[340px] sm:h-[420px] rounded-3xl bg-[#FBE9E7]/70 border border-[#1B365D]/12 shadow-md overflow-hidden select-none"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="w-full h-full flex items-center justify-center cursor-zoom-in focus:outline-none"
                aria-label="View full size photo"
              >
                <img
                  key={current.src}
                  src={current.src}
                  alt={current.alt}
                  data-source="client"
                  data-subject="Aulia and Ammara entrepreneurship journey"
                  className="w-full h-full object-contain transition-opacity duration-300"
                />
              </button>

              {/* Top-left Slide Counter + Pause/Play */}
              <div className="absolute top-3 left-3 flex items-center gap-1.5">
                <div className="rounded-full bg-[#1B365D]/85 text-[#FCF7F2] px-3 py-1 text-xs font-bold tabular-nums pointer-events-none">
                  {activeIdx + 1} / {total}
                </div>
                <button
                  type="button"
                  onClick={() => setIsPaused((p) => !p)}
                  aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
                  className="w-7 h-7 rounded-full bg-[#FFFDF9]/90 text-[#1B365D] border border-[#1B365D]/15 shadow-sm flex items-center justify-center hover:bg-[#FFFDF9] cursor-pointer"
                >
                  {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                </button>
              </div>

              {/* Top-right Expand Button */}
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Open fullscreen viewer"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-[#FFFDF9]/90 text-[#1B365D] border border-[#1B365D]/15 shadow-sm flex items-center justify-center hover:bg-[#FFFDF9] cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
              </button>

              {/* Prev / Next Arrows */}
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#FFFDF9]/90 text-[#1B365D] border border-[#1B365D]/15 shadow-md flex items-center justify-center hover:bg-[#1B365D] hover:text-[#FCF7F2] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#FFFDF9]/90 text-[#1B365D] border border-[#1B365D]/15 shadow-md flex items-center justify-center hover:bg-[#1B365D] hover:text-[#FCF7F2] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Clickable Thumbnail Strip Underneath */}
            <div
              ref={thumbStripRef}
              className="relative flex items-center gap-2 overflow-x-auto pb-1.5 pt-0.5 px-0.5"
              role="tablist"
              aria-label="Journey photo thumbnails"
            >
              {JOURNEY_PHOTOS.map((photo, idx) => {
                const active = idx === activeIdx
                return (
                  <button
                    key={photo.src}
                    ref={(el) => {
                      thumbRefs.current[idx] = el
                    }}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`View photo ${idx + 1} of ${total}`}
                    onClick={() => setActiveIdx(idx)}
                    className={`w-14 h-14 sm:w-16 sm:h-16 shrink-0 rounded-xl overflow-hidden border-2 transition-all cursor-pointer bg-[#FBE9E7] ${
                      active
                        ? 'border-[#1B365D] ring-2 ring-[#1B365D]/25 opacity-100 scale-[1.03]'
                        : 'border-transparent opacity-65 hover:opacity-100 hover:border-[#D46A84]/50'
                    }`}
                  >
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center"
                    />
                  </button>
                )
              })}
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

      {/* Full-View Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1B365D]/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Full size journey photo"
        >
          <div
            className="relative max-w-4xl w-full flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between text-[#FCF7F2] px-1">
              <span className="text-xs sm:text-sm font-bold tabular-nums">
                {activeIdx + 1} / {total}
              </span>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close fullscreen photo"
                className="w-9 h-9 rounded-full bg-[#FCF7F2]/15 hover:bg-[#FCF7F2]/25 text-[#FCF7F2] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative w-full flex items-center justify-center">
              <img
                src={current.src}
                alt={current.alt}
                className="max-h-[78vh] max-w-full rounded-2xl object-contain shadow-2xl bg-[#FCF7F2]/5"
              />
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous photo"
                className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#FFFDF9]/90 text-[#1B365D] shadow-lg flex items-center justify-center hover:bg-[#FFFDF9] cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next photo"
                className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#FFFDF9]/90 text-[#1B365D] shadow-lg flex items-center justify-center hover:bg-[#FFFDF9] cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
