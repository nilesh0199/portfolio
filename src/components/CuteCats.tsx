import { useState } from 'react';

/**
 * Hand-crafted cohesive minimal vector cat family sharing one illustration style:
 * smooth plump silhouettes, pink inner ears, blush cheeks, subtle back stripes,
 * emerald collar accent, and gentle CSS micro-animations across light & dark themes.
 */

export function SleepingCatDivider() {
  const [awake, setAwake] = useState(false);

  const handleWake = () => {
    setAwake(true);
    window.setTimeout(() => setAwake(false), 1800);
  };

  return (
    <div className="relative w-full pt-12 pb-1">
      {/* Hairline divider */}
      <div className="h-px w-full bg-zinc-300/80 dark:bg-zinc-800/75" />

      {/* Plump curled sleeping cat resting flush on the divider */}
      <button
        type="button"
        onClick={handleWake}
        onMouseEnter={() => setAwake(true)}
        onMouseLeave={() => setAwake(false)}
        aria-label="Wake the sleeping cat"
        title={awake ? 'purr...' : 'zzz...'}
        className="group absolute right-5 bottom-[0px] cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-none sm:right-10"
      >
        {!awake && (
          <span aria-hidden="true" className="pointer-events-none">
            <span className="cute-z-1 absolute -top-2 right-1 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
              z
            </span>
            <span className="cute-z-2 absolute -top-5 -right-2 font-mono text-[11px] text-zinc-500/85 dark:text-zinc-400/85">
              z
            </span>
          </span>
        )}

        {awake && (
          <span
            aria-hidden="true"
            className="cute-heart pointer-events-none absolute -top-4 left-4 text-[13px] leading-none text-emerald-500"
          >
            ♥
          </span>
        )}

        <svg
          width="90"
          height="52"
          viewBox="0 0 66 38"
          fill="none"
          aria-hidden="true"
          className="cat-mascot-svg block overflow-visible"
        >
          {/* Tail curled lazily up behind */}
          <path
            d="M52 33 C62 32, 64 20, 56 17"
            stroke="var(--cat-a-body)"
            strokeWidth="5.2"
            strokeLinecap="round"
            className="cute-tail-sway"
          />

          <g className="cute-breathe">
            {/* Rounded body */}
            <path
              d="M11 36 C8 22, 20 14, 36 14 C50 14, 57 22, 55 36 Z"
              fill="var(--cat-a-body)"
            />
            {/* Soft back stripe accents */}
            <path
              d="M36 15.2 C37 19, 36 22, 35 23 M42 16 C43 19.5, 42 22.5, 41 23.5"
              stroke="var(--cat-a-eye)"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.16"
            />
            {/* Emerald collar */}
            <path
              d="M20 26 Q26 28.5 31 24.5"
              stroke="#10b981"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
            {/* Head */}
            <g
              className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{
                transformOrigin: '20px 23px',
                transform: awake ? 'translateY(-1.5px) rotate(-4deg)' : 'translateY(0)',
              }}
            >
              {/* Ears */}
              <path d="M12 19 L10 9 L19 14 Z" fill="var(--cat-a-body)" />
              <path d="M22 14 L29 8 L29 19 Z" fill="var(--cat-a-body)" />
              <path d="M13 17 L12 11.5 L17 14.5 Z" fill="#f4a8b8" opacity="0.68" />
              <path d="M23.5 14.5 L27.5 11 L27.5 17 Z" fill="#f4a8b8" opacity="0.68" />
              {/* Round face */}
              <ellipse cx="20.5" cy="21.5" rx="10.5" ry="8.5" fill="var(--cat-a-body)" />
              {/* Cheeks */}
              <ellipse cx="14.2" cy="23.2" rx="1.8" ry="1.1" fill="#f472b6" opacity="0.38" />
              <ellipse cx="26.8" cy="23.2" rx="1.8" ry="1.1" fill="#f472b6" opacity="0.38" />
              {awake ? (
                <g>
                  <circle cx="16.5" cy="21" r="1.55" fill="var(--cat-a-eye)" />
                  <circle cx="24.2" cy="21" r="1.55" fill="var(--cat-a-eye)" />
                  <circle cx="17" cy="20.5" r="0.5" fill="#10b981" />
                  <circle cx="24.7" cy="20.5" r="0.5" fill="#10b981" />
                </g>
              ) : (
                <g>
                  <path
                    d="M14.5 21.2 Q16.5 22.9 18.5 21.2"
                    stroke="var(--cat-a-eye)"
                    strokeWidth="1.55"
                    strokeLinecap="round"
                  />
                  <path
                    d="M22.2 21.2 Q24.2 22.9 26.2 21.2"
                    stroke="var(--cat-a-eye)"
                    strokeWidth="1.55"
                    strokeLinecap="round"
                  />
                </g>
              )}
              <circle cx="20.4" cy="23" r="0.95" fill="#f4a8b8" />
            </g>
            {/* Tucked front paw */}
            <ellipse cx="17" cy="35" rx="4.4" ry="2.2" fill="var(--cat-a-body)" />
          </g>
        </svg>
      </button>
    </div>
  );
}

/**
 * Projects tab: full-body curious sitting cat with an S-curved tail, blinking eyes,
 * emerald collar bell, and a gentle head tilt when hovered or clicked.
 */
export function SittingWatchCat({ className = '' }: { className?: string }) {
  const [curious, setCurious] = useState(false);

  return (
    <button
      type="button"
      onClick={() => {
        setCurious(true);
        window.setTimeout(() => setCurious(false), 1200);
      }}
      onMouseEnter={() => setCurious(true)}
      onMouseLeave={() => setCurious(false)}
      aria-label="Say hi to the sitting cat"
      title={curious ? 'oooh!' : 'meow'}
      className={`group relative block cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-none ${className}`}
    >
      {curious && (
        <span
          aria-hidden="true"
          className="cute-heart pointer-events-none absolute -top-3 left-5 font-mono text-[11px] font-medium text-emerald-500"
        >
          ✦
        </span>
      )}
      <svg
        width="74"
        height="62"
        viewBox="0 0 74 62"
        fill="none"
        aria-hidden="true"
        className="cat-mascot-svg block overflow-visible"
      >
        {/* S-curved fluffy tail rising behind the seated body */}
        <path
          d="M46 56 C61 56, 67 42, 60 32 C56 26, 61 21, 65 24"
          stroke="var(--cat-a-body)"
          strokeWidth="5.4"
          strokeLinecap="round"
          className="cute-tail-sway"
        />

        <g className="cute-breathe">
          {/* Plump seated body */}
          <path
            d="M20 60 C15 49, 17 34, 28 29 C39 24, 52 31, 52 47 C52 55, 47 60, 40 60 Z"
            fill="var(--cat-a-body)"
          />
          {/* Subtle back stripe accents */}
          <path
            d="M43 34 C45 36.5, 45.5 39, 44.5 40.5 M47 41 C49 43, 49.5 45.5, 48.5 47"
            stroke="var(--cat-a-eye)"
            strokeWidth="1.7"
            strokeLinecap="round"
            opacity="0.16"
          />
          {/* Emerald collar + tiny golden bell */}
          <path
            d="M20 31.5 Q30 34.5 39 30.5"
            stroke="#10b981"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="28" cy="34.2" r="2" fill="#fbbf24" />

          {/* Seated head (tilts curiously on hover) */}
          <g
            className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              transformOrigin: '30px 26px',
              transform: curious ? 'rotate(-7deg) translateY(-1px)' : 'rotate(0deg)',
            }}
          >
            {/* Ears */}
            <path d="M20 21 L17 7 L29 14 Z" fill="var(--cat-a-body)" />
            <path d="M32 14 L42 6 L42 21 Z" fill="var(--cat-a-body)" />
            <path d="M21.4 18.8 L19.6 11.2 L26.5 15.2 Z" fill="#f4a8b8" opacity="0.68" />
            <path d="M33.8 15.2 L40 10.6 L39.8 18.6 Z" fill="#f4a8b8" opacity="0.68" />
            {/* Round face */}
            <ellipse cx="30" cy="22.5" rx="12.5" ry="10.2" fill="var(--cat-a-body)" />
            {/* Blush cheeks */}
            <ellipse cx="22" cy="24.8" rx="2.3" ry="1.3" fill="#f472b6" opacity="0.36" />
            <ellipse cx="37.8" cy="24.8" rx="2.3" ry="1.3" fill="#f472b6" opacity="0.36" />
            {/* Blinking eyes */}
            <g className="cute-blink">
              <circle cx="24.8" cy="22" r="2" fill="var(--cat-a-eye)" />
              <circle cx="34.6" cy="22" r="2" fill="var(--cat-a-eye)" />
              <circle cx="25.4" cy="21.2" r="0.65" fill="#10b981" opacity="0.8" />
              <circle cx="35.2" cy="21.2" r="0.65" fill="#10b981" opacity="0.8" />
            </g>
            {/* Nose & gentle w mouth */}
            <ellipse cx="29.7" cy="24.1" rx="1.3" ry="0.95" fill="#f4a8b8" />
            <path
              d="M27.4 26 Q28.6 27.3 29.7 25.9 Q30.8 27.3 32 26"
              stroke="var(--cat-a-eye)"
              strokeWidth="1.2"
              strokeLinecap="round"
              fill="none"
              opacity="0.82"
            />
            {/* Whiskers */}
            <path
              d="M19 23.6 L11.5 22.8 M19 26 L12 27 M41 23.6 L48 22.8 M41 26 L47.5 27"
              stroke="var(--cat-whisker)"
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.55"
            />
          </g>

          {/* Neat front paws flush on divider */}
          <ellipse cx="24.5" cy="59.4" rx="4.6" ry="2.5" fill="var(--cat-a-body)" />
          <ellipse cx="33.5" cy="59.4" rx="4.6" ry="2.5" fill="var(--cat-a-body)" />
        </g>
      </svg>
    </button>
  );
}

/**
 * Activity tab: cozy side-profile cat typing on an open, glowing minimalist laptop.
 * Shows the cat's full silhouette, waving tail, alternating tapping paws, and live
 * emerald code lines scrolling inside the screen.
 */
export function TypingCat({ className = '' }: { className?: string }) {
  return (
    <div className={`select-none ${className}`} aria-hidden="true">
      <svg
        width="114"
        height="58"
        viewBox="0 0 114 58"
        fill="none"
        className="cat-mascot-svg block overflow-visible"
      >
        {/* Curled happy tail swaying behind */}
        <path
          d="M19 49 C8 48, 5 34, 14 27 C17 24.5, 19 21, 16 18"
          stroke="var(--cat-a-body)"
          strokeWidth="5.2"
          strokeLinecap="round"
          className="cute-tail-sway"
        />

        <g className="cute-breathe">
          {/* Seated cozy body in side/3-quarter profile */}
          <path
            d="M17 55 C14 40, 22 28, 36 27 C47 26, 54 36, 52 55 Z"
            fill="var(--cat-a-body)"
          />
          {/* Soft stripes across back */}
          <path
            d="M23 35 C26 37, 27 39.5, 26.5 41.5 M20.5 42 C23.5 43.5, 24.5 46, 24 48"
            stroke="var(--cat-a-eye)"
            strokeWidth="1.7"
            strokeLinecap="round"
            opacity="0.16"
          />
          {/* Emerald collar */}
          <path
            d="M32 30 Q41 33 49 28.5"
            stroke="#10b981"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Cute head focused right toward the laptop */}
          <g>
            {/* Ears */}
            <path d="M31 19 L28 5 L40 12 Z" fill="var(--cat-a-body)" />
            <path d="M44 13 L53 6 L53 20 Z" fill="var(--cat-a-body)" />
            <path d="M32.4 17 L30.6 9.5 L38 13.4 Z" fill="#f4a8b8" opacity="0.68" />
            <path d="M45.8 14 L51.2 9.8 L51.2 17.5 Z" fill="#f4a8b8" opacity="0.68" />
            {/* Face */}
            <ellipse cx="42.5" cy="21" rx="11.5" ry="9.5" fill="var(--cat-a-body)" />
            {/* Blush cheeks */}
            <ellipse cx="49" cy="23.5" rx="2" ry="1.2" fill="#f472b6" opacity="0.38" />
            {/* Blinking eyes glancing slightly right */}
            <g className="cute-blink">
              <circle cx="40.5" cy="20.5" r="1.8" fill="var(--cat-a-eye)" />
              <circle cx="48.5" cy="20.5" r="1.8" fill="var(--cat-a-eye)" />
              <circle cx="41.2" cy="19.9" r="0.55" fill="#10b981" opacity="0.85" />
              <circle cx="49.2" cy="19.9" r="0.55" fill="#10b981" opacity="0.85" />
            </g>
            {/* Tiny nose */}
            <circle cx="45.8" cy="22.8" r="1" fill="#f4a8b8" />
            {/* Whiskers */}
            <path
              d="M52.5 22 L59 21 M52.5 24.4 L59 25.2"
              stroke="var(--cat-whisker)"
              strokeWidth="1.1"
              strokeLinecap="round"
              opacity="0.52"
            />
          </g>
        </g>

        {/* Alternating front paws reaching onto the laptop keyboard */}
        <ellipse cx="58" cy="51.2" rx="5.2" ry="2.8" fill="var(--cat-a-body)" className="cute-paw-l" />
        <ellipse cx="66" cy="51.5" rx="5.2" ry="2.8" fill="var(--cat-a-body)" className="cute-paw-r" />

        {/* Open angled minimalist laptop (crisp in BOTH light & dark modes) */}
        {/* Screen glow halo */}
        <path
          d="M84 52 L96 19 L72 24 Z"
          fill="#10b981"
          opacity="0.09"
          className="cute-laptop-dot"
        />
        {/* Flat keyboard deck resting flush on divider */}
        <rect
          x="56"
          y="51.8"
          width="36"
          height="3.8"
          rx="1.9"
          fill="#52525b"
          stroke="#71717a"
          strokeWidth="0.7"
        />
        {/* Open angled screen lid */}
        <path
          d="M88.5 52.8 L100 18.5 L103.5 19.6 L92 53.9 Z"
          fill="#27272a"
          stroke="#71717a"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        {/* Glowing emerald inner screen edge + animated code bars floating beside it */}
        <line
          x1="89.4"
          y1="49"
          x2="99"
          y2="21"
          stroke="#10b981"
          strokeWidth="1.4"
          strokeLinecap="round"
          className="cute-laptop-dot"
        />
        <g stroke="#10b981" strokeWidth="1.8" strokeLinecap="round">
          <line x1="72" y1="29" x2="82" y2="29" className="cute-code-1" />
          <line x1="75" y1="34" x2="86" y2="34" className="cute-code-2" />
          <line x1="71" y1="39" x2="80" y2="39" className="cute-code-3" />
        </g>
      </svg>
    </div>
  );
}

/**
 * About tab: articulated big-stretch cat continuously performing a smooth
 * looping yoga stretch (body elongates, head dips low, paws slide forward, tail lifts).
 */
export function StretchingCat({ className = '' }: { className?: string }) {
  const [petted, setPetted] = useState(false);

  return (
    <button
      type="button"
      onClick={() => {
        setPetted(true);
        window.setTimeout(() => setPetted(false), 1100);
      }}
      aria-label="Say hi to the stretching cat"
      title="biiig stretch!"
      className={`group relative block cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-none ${className}`}
    >
      {petted && (
        <span
          aria-hidden="true"
          className="cute-heart pointer-events-none absolute -top-3 left-8 text-[12px] leading-none text-emerald-500"
        >
          ♥
        </span>
      )}
      <span
        aria-hidden="true"
        className="stretch-spark pointer-events-none absolute top-0 right-1 font-mono text-[10px] text-emerald-500/80"
      >
        ✦
      </span>
      <svg
        width="104"
        height="56"
        viewBox="0 0 104 56"
        fill="none"
        aria-hidden="true"
        className="block overflow-visible"
      >
        {/* Subtle floor shadow expanding as the cat stretches */}
        <ellipse
          cx="46"
          cy="54"
          rx="34"
          ry="2.2"
          fill="var(--cat-a-body)"
          opacity="0.1"
          className="stretch-shadow"
        />

        {/* Tail pivoting from rump base */}
        <path
          d="M75 29 C82 19, 80 8, 89 6"
          stroke="var(--cat-a-body)"
          strokeWidth="5.4"
          strokeLinecap="round"
          className="stretch-tail"
        />

        {/* Hind legs anchored solidly flush on divider baseline (y=53) */}
        <rect x="64" y="34" width="7.2" height="19.5" rx="3.6" fill="var(--cat-a-body)" />
        <rect x="57.5" y="38" width="6.5" height="15.5" rx="3.2" fill="var(--cat-a-body)" />
        <ellipse cx="66.5" cy="52.6" rx="4.8" ry="2.2" fill="var(--cat-a-body)" />
        <ellipse cx="59.5" cy="52.6" rx="4.5" ry="2.2" fill="var(--cat-a-body)" />

        {/* Articulated body arching & elongating during the stretch */}
        <g className="stretch-body">
          <path
            d="M24 44 C33 41, 43 24, 58 21 C69 19, 77 25, 75 37 C72 44, 62 44, 52 42 C42 40, 34 46, 26 49 Z"
            fill="var(--cat-a-body)"
          />
          {/* Subtle back stripes */}
          <path
            d="M57 22.8 C58.2 26.8, 57.6 30, 56.5 31.8 M63.2 22.5 C64.2 26.5, 63.6 29.8, 62.5 31.5"
            stroke="var(--cat-a-eye)"
            strokeWidth="1.7"
            strokeLinecap="round"
            opacity="0.18"
          />
          {/* Emerald collar */}
          <path
            d="M28 38 Q33 43 38 38.5"
            stroke="#10b981"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>

        {/* Extended front paws sliding forward along the divider */}
        <g className="stretch-paws">
          <path
            d="M34 45 L16 52.2"
            stroke="var(--cat-a-body)"
            strokeWidth="6.4"
            strokeLinecap="round"
          />
          <ellipse cx="14.5" cy="52.6" rx="6.6" ry="2.4" fill="var(--cat-a-body)" />
          <ellipse cx="22" cy="52.8" rx="6" ry="2.3" fill="var(--cat-a-body)" />
        </g>

        {/* Head dipping down happily into the bow */}
        <g className="stretch-head">
          {/* Ears */}
          <path d="M21 35 L18 23.5 L28 29 Z" fill="var(--cat-a-body)" />
          <path d="M30 29 L37 21.5 L39 34 Z" fill="var(--cat-a-body)" />
          <path d="M22 33.4 L20.4 27 L26 30 Z" fill="#f4a8b8" opacity="0.68" />
          <path d="M31.5 29.8 L35.8 25.3 L36.8 32.5 Z" fill="#f4a8b8" opacity="0.68" />
          {/* Face */}
          <ellipse cx="29" cy="36.5" rx="10.8" ry="8.6" fill="var(--cat-a-body)" />
          {/* Happy ^ ^ eyes */}
          <path
            d="M23 36.4 Q24.8 33.8 26.6 36.4"
            stroke="var(--cat-a-eye)"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M31 36.4 Q32.8 33.8 34.6 36.4"
            stroke="var(--cat-a-eye)"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
          />
          {/* Blush & tiny nose */}
          <ellipse cx="21.2" cy="38.6" rx="1.9" ry="1.05" fill="#f472b6" opacity="0.4" />
          <ellipse cx="36.2" cy="38.6" rx="1.9" ry="1.05" fill="#f472b6" opacity="0.4" />
          <circle cx="28.9" cy="38.1" r="0.95" fill="#f4a8b8" />
        </g>
      </svg>
    </button>
  );
}
