import React from 'react'

interface Props {
  compact?: boolean
  className?: string
}

export const TinyFoodyCrest: React.FC<Props> = ({ compact = false, className = '' }) => {
  if (compact) {
    return (
      <div className={`inline-flex items-center gap-2.5 ${className}`}>
        <div className="relative flex items-center justify-center rounded-xl bg-[#1B365D] px-3 py-1.5 border-2 border-[#D9B15F]/70 shadow-sm">
          <span className="font-display font-extrabold tracking-wide text-[#FCF7F2] text-sm sm:text-base leading-none">
            TINY FOODY
          </span>
        </div>
        <div className="hidden sm:flex flex-col leading-tight">
          <span className="font-script text-[#1B365D] text-lg font-bold leading-none">
            by Aulia &amp; Ammara
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D46A84]">
            A Tiny CEOs Venture
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className={`inline-block select-none ${className}`} aria-label="Tiny Foody by Aulia & Ammara">
      <svg
        viewBox="0 0 420 148"
        className="w-full max-w-[340px] sm:max-w-[380px] h-auto drop-shadow-[0_10px_24px_rgba(27,54,93,0.16)]"
        role="img"
      >
        {/* Outer Navy Scalloped Signboard */}
        <path
          d="M 38 36 Q 210 4 382 36 Q 406 42 406 66 L 406 86 Q 406 108 382 112 Q 210 124 38 112 Q 14 108 14 86 L 14 66 Q 14 42 38 36 Z"
          fill="#1B365D"
          stroke="#FCF7F2"
          strokeWidth="4"
        />
        {/* Inner Champagne Gold Hairline */}
        <path
          d="M 45 43 Q 210 14 375 43 Q 396 48 396 68 L 396 84 Q 396 101 375 104 Q 210 115 45 104 Q 24 101 24 84 L 24 68 Q 24 48 45 43 Z"
          fill="none"
          stroke="#D9B15F"
          strokeWidth="1.8"
          strokeOpacity="0.85"
        />
        {/* Decorative Gold Sparkle Stars */}
        <g fill="#E8C677">
          <path d="M52 68 L54.5 74 L60.5 76.5 L54.5 79 L52 85 L49.5 79 L43.5 76.5 L49.5 74 Z" />
          <path d="M368 68 L370.5 74 L376.5 76.5 L370.5 79 L368 85 L365.5 79 L359.5 76.5 L365.5 74 Z" />
          <circle cx="67" cy="60" r="2.2" />
          <circle cx="353" cy="60" r="2.2" />
        </g>
        {/* Main Brand Text */}
        <text
          x="210"
          y="84"
          textAnchor="middle"
          fill="#FCF7F2"
          fontFamily="Fraunces, Georgia, serif"
          fontWeight="800"
          fontSize="44"
          letterSpacing="2"
        >
          TINY FOODY
        </text>
        {/* Flowing Cream Ribbon */}
        <path
          d="M 98 102 Q 210 92 322 102 L 336 130 L 308 124 Q 210 115 112 124 L 84 130 Z"
          fill="#FCF7F2"
          stroke="#1B365D"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <text
          x="210"
          y="120"
          textAnchor="middle"
          fill="#1B365D"
          fontFamily="Caveat, cursive"
          fontWeight="700"
          fontSize="24"
        >
          by Aulia &amp; Ammara
        </text>
      </svg>
    </div>
  )
}
