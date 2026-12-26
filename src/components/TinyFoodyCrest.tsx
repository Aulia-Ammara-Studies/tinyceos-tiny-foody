import React from 'react'

interface Props {
  compact?: boolean
  className?: string
}

export const TinyFoodyCrest: React.FC<Props> = ({ compact = false, className = '' }) => {
  if (compact) {
    return (
      <div className={`inline-flex items-center gap-2.5 ${className}`}>
        <svg
          viewBox="0 0 210 66"
          className="h-11 sm:h-12 w-auto drop-shadow-xs shrink-0"
          role="img"
          aria-label="Tiny Foody Logo"
        >
          {/* Scalloped Navy Signboard */}
          <path
            d="M 18 14 Q 105 2 192 14 Q 204 17 204 28 L 204 38 Q 204 49 192 51 Q 105 58 18 51 Q 6 49 6 38 L 6 28 Q 6 17 18 14 Z"
            fill="#1B365D"
            stroke="#FCF7F2"
            strokeWidth="2.4"
          />
          <path
            d="M 21 18 Q 105 7 189 18 Q 199 20 199 29 L 199 37 Q 199 45 189 47 Q 105 53 21 47 Q 11 45 11 37 L 11 29 Q 11 20 21 18 Z"
            fill="none"
            stroke="#F5E0B7"
            strokeWidth="1"
            strokeOpacity="0.65"
          />
          {/* Left Mini Cookie */}
          <circle cx="25" cy="33" r="8" fill="#D99B52" stroke="#9E652B" strokeWidth="1" />
          <circle cx="22.5" cy="30.5" r="1.3" fill="#4A2C1A" />
          <circle cx="27.5" cy="31.5" r="1.2" fill="#4A2C1A" />
          <circle cx="24" cy="35.5" r="1.3" fill="#4A2C1A" />
          <circle cx="28" cy="36" r="1.1" fill="#4A2C1A" />
          {/* Right Mini Cupcake */}
          <path d="M 179 34 L 181 42 L 189 42 L 191 34 Z" fill="#8B7BB8" />
          <path d="M 177 34 Q 177 27 185 26 Q 193 27 193 34 Z" fill="#F9EBC8" />
          <circle cx="185" cy="24.5" r="2.2" fill="#D94862" />
          {/* TINY FOODY Text */}
          <text
            x="105"
            y="39"
            textAnchor="middle"
            fill="#F6E2B8"
            fontFamily="Fraunces, Georgia, serif"
            fontWeight="800"
            fontSize="21"
            letterSpacing="0.8"
          >
            TINY FOODY
          </text>
        </svg>
        <div className="hidden sm:flex flex-col leading-tight">
          <span className="font-script text-[#1B365D] text-lg font-bold leading-none">
            by Aulia &amp; Ammara
          </span>
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#D46A84]">
            A Tiny CEOs Venture
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className={`inline-block select-none ${className}`} aria-label="Tiny Foody by Aulia & Ammara">
      <svg
        viewBox="0 0 480 176"
        className="w-full max-w-[360px] sm:max-w-[420px] h-auto drop-shadow-[0_12px_26px_rgba(27,54,93,0.18)]"
        role="img"
      >
        {/* Outer Scalloped Navy Signboard matching Booth Sign */}
        <path
          d="M 52 36 Q 240 4 428 36 Q 442 40 448 52 Q 464 58 464 78 L 464 96 Q 464 116 448 122 Q 442 132 428 134 Q 240 148 52 134 Q 38 132 32 122 Q 16 116 16 96 L 16 78 Q 16 58 32 52 Q 38 40 52 36 Z"
          fill="#1B365D"
          stroke="#FCF7F2"
          strokeWidth="4.5"
        />
        {/* Inner Warm Cream Hairline Border */}
        <path
          d="M 58 44 Q 240 14 422 44 Q 434 48 439 58 Q 454 64 454 80 L 454 94 Q 454 110 439 116 Q 434 124 422 126 Q 240 139 58 126 Q 46 124 41 116 Q 26 110 26 94 L 26 80 Q 26 64 41 58 Q 46 48 58 44 Z"
          fill="none"
          stroke="#F5E0B7"
          strokeWidth="2"
          strokeOpacity="0.8"
        />

        {/* LEFT ARTWORK: Pair of Chocolate Chip Cookies */}
        <g transform="translate(52, 64)">
          {/* Back Cookie */}
          <circle cx="14" cy="18" r="14.5" fill="#C98842" stroke="#8C5520" strokeWidth="1.4" />
          <circle cx="9" cy="13" r="2.2" fill="#4A2A16" />
          <circle cx="18" cy="11" r="1.8" fill="#4A2A16" />
          <circle cx="12" cy="23" r="2" fill="#4A2A16" />
          <circle cx="21" cy="21" r="2.2" fill="#4A2A16" />
          {/* Front Cookie */}
          <circle cx="30" cy="31" r="16" fill="#DFA056" stroke="#9A6126" strokeWidth="1.5" />
          <circle cx="24" cy="24" r="2.4" fill="#4A2A16" />
          <circle cx="35" cy="24" r="2" fill="#4A2A16" />
          <circle cx="29" cy="33" r="2.5" fill="#4A2A16" />
          <circle cx="22" cy="37" r="1.9" fill="#4A2A16" />
          <circle cx="37" cy="36" r="2.2" fill="#4A2A16" />
          <circle cx="30" cy="42" r="1.7" fill="#4A2A16" />
        </g>

        {/* RIGHT ARTWORK: Lavender-Cup Buttercream Sprinkle Cupcake with Cherry */}
        <g transform="translate(384, 52)">
          {/* Fluted Lavender Liner */}
          <path d="M 8 36 L 13 56 L 37 56 L 42 36 Z" fill="#7D6CAE" stroke="#53447E" strokeWidth="1.4" />
          <line x1="16" y1="37" x2="18" y2="55" stroke="#5E4F8E" strokeWidth="1.3" />
          <line x1="25" y1="37" x2="25" y2="55" stroke="#5E4F8E" strokeWidth="1.3" />
          <line x1="34" y1="37" x2="32" y2="55" stroke="#5E4F8E" strokeWidth="1.3" />
          {/* Frosting Swirl Layers */}
          <path d="M 4 36 Q 4 27 25 27 Q 46 27 46 36 Q 46 40 25 40 Q 4 40 4 36 Z" fill="#FBECC9" stroke="#D9BE87" strokeWidth="1.2" />
          <path d="M 9 29 Q 9 19 25 19 Q 41 19 41 29 Q 41 32 25 32 Q 9 32 9 29 Z" fill="#FFF3D6" stroke="#D9BE87" strokeWidth="1.1" />
          <path d="M 15 21 Q 15 12 25 11 Q 35 12 35 21 Q 35 24 25 24 Q 15 24 15 21 Z" fill="#FFF7E4" stroke="#D9BE87" strokeWidth="1" />
          {/* Colorful Sprinkles */}
          <rect x="13" y="31" width="4.5" height="1.8" rx="0.9" fill="#E85B7B" transform="rotate(-20 13 31)" />
          <rect x="24" y="33" width="4.5" height="1.8" rx="0.9" fill="#4BA3C7" transform="rotate(15 24 33)" />
          <rect x="34" y="30" width="4.5" height="1.8" rx="0.9" fill="#6AB87A" transform="rotate(-15 34 30)" />
          <rect x="18" y="24" width="4" height="1.7" rx="0.8" fill="#F0A842" transform="rotate(25 18 24)" />
          <rect x="29" y="23" width="4" height="1.7" rx="0.8" fill="#E85B7B" transform="rotate(-25 29 23)" />
          {/* Red Cherry on Top */}
          <path d="M 26 8 Q 29 2 33 3" fill="none" stroke="#4D7258" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="25" cy="11" r="5" fill="#D93855" stroke="#991F36" strokeWidth="1" />
          <circle cx="23.5" cy="9.5" r="1.3" fill="#FFD6DD" />
        </g>

        {/* Cream Four-Point Sparkle Stars */}
        <g fill="#F6E2B8">
          <path d="M 96 56 L 98.2 61.5 L 103.8 63.7 L 98.2 65.9 L 96 71.4 L 93.8 65.9 L 88.2 63.7 L 93.8 61.5 Z" />
          <path d="M 382 54 L 384 59 L 389 61 L 384 63 L 382 68 L 380 63 L 375 61 L 380 59 Z" />
          <circle cx="52" cy="108" r="2.2" />
          <circle cx="436" cy="112" r="2.2" />
          <circle cx="110" cy="49" r="1.8" />
          <circle cx="370" cy="48" r="1.8" />
        </g>

        {/* Main Brand Lettering */}
        <text
          x="240"
          y="96"
          textAnchor="middle"
          fill="#F6E2B8"
          fontFamily="Fraunces, Georgia, serif"
          fontWeight="800"
          fontSize="45"
          letterSpacing="1.6"
        >
          TINY FOODY
        </text>

        {/* Notched Cream Ribbon Tails */}
        <path
          d="M 106 124 L 84 152 L 108 148 L 116 158 L 136 130 Z"
          fill="#EFE5D8"
          stroke="#1B365D"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M 374 124 L 396 152 L 372 148 L 364 158 L 344 130 Z"
          fill="#EFE5D8"
          stroke="#1B365D"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Flowing Cream Center Ribbon Banner */}
        <path
          d="M 116 116 Q 240 103 364 116 L 358 148 Q 240 135 122 148 Z"
          fill="#FCF7F2"
          stroke="#1B365D"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <text
          x="240"
          y="136"
          textAnchor="middle"
          fill="#1B365D"
          fontFamily="Caveat, cursive"
          fontWeight="700"
          fontSize="27"
        >
          by Aulia &amp; Ammara
        </text>
      </svg>
    </div>
  )
}
