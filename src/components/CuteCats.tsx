import { useState } from 'react';

/**
 * Hand-crafted minimal vector cat mascots sized generously for crisp readability.
 * Adapts automatically to warm-porcelain Light Mode and obsidian Dark Mode.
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
            <span className="cute-z-1 absolute -top-2 right-1 font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
              z
            </span>
            <span className="cute-z-2 absolute -top-5 -right-2 font-mono text-[11px] text-zinc-400/75 dark:text-zinc-600">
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
          className="block overflow-visible"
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
 * Shy minimal cat peeking ears, blinking eyes, whiskers, and tiny paws over a heading divider.
 */
export function PeekingCat({ className = '' }: { className?: string }) {
  const [popped, setPopped] = useState(false);

  return (
    <button
      type="button"
      onClick={() => {
        setPopped(true);
        window.setTimeout(() => setPopped(false), 900);
      }}
      onMouseEnter={() => setPopped(true)}
      onMouseLeave={() => setPopped(false)}
      aria-label="Say hi to the peeking cat"
      title="meow"
      className={`group relative block cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-none ${className}`}
    >
      <svg
        width="76"
        height="48"
        viewBox="0 0 54 34"
        fill="none"
        aria-hidden="true"
        className="block overflow-visible"
      >
        <g
          className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{
            transformOrigin: '27px 32px',
            transform: popped ? 'translateY(-4px)' : 'translateY(0)',
          }}
        >
          {/* Ears */}
          <path d="M12 18 L10 3 L23 11 Z" fill="var(--cat-a-body)" />
          <path d="M42 18 L44 3 L31 11 Z" fill="var(--cat-a-body)" />
          <path d="M14.2 15.8 L13 7.3 L20.4 11.8 Z" fill="#f4a8b8" opacity="0.68" />
          <path d="M39.8 15.8 L41 7.3 L33.6 11.8 Z" fill="#f4a8b8" opacity="0.68" />

          {/* Round head */}
          <path
            d="M9 32.5 C9 17, 16 10, 27 10 C38 10, 45 17, 45 32.5 Z"
            fill="var(--cat-a-body)"
          />

          {/* Soft cheeks */}
          <ellipse cx="16.5" cy="24.5" rx="2.4" ry="1.3" fill="#f472b6" opacity="0.35" />
          <ellipse cx="37.5" cy="24.5" rx="2.4" ry="1.3" fill="#f472b6" opacity="0.35" />

          {/* Blinking eyes */}
          <g className="cute-blink">
            <circle cx="20.5" cy="21" r="2.15" fill="var(--cat-a-eye)" />
            <circle cx="33.5" cy="21" r="2.15" fill="var(--cat-a-eye)" />
            <circle cx="21.2" cy="20.1" r="0.65" fill="#10b981" opacity="0.75" />
            <circle cx="34.2" cy="20.1" r="0.65" fill="#10b981" opacity="0.75" />
          </g>

          {/* Nose & tiny w mouth */}
          <ellipse cx="27" cy="23.4" rx="1.4" ry="1" fill="#f4a8b8" />
          <path
            d="M24.2 25.4 Q25.6 26.8 27 25.2 Q28.4 26.8 29.8 25.4"
            stroke="var(--cat-a-eye)"
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
            opacity="0.82"
          />

          {/* Whiskers */}
          <path
            d="M11.5 22.8 L4.5 21.8 M11.5 25.2 L4.5 26.2 M42.5 22.8 L49.5 21.8 M42.5 25.2 L49.5 26.2"
            stroke="var(--cat-a-body)"
            strokeWidth="1.15"
            strokeLinecap="round"
            opacity="0.58"
          />
        </g>

        {/* Two cute paws resting firmly on the divider edge */}
        <ellipse cx="17" cy="32" rx="4.4" ry="2.7" fill="var(--cat-a-body)" />
        <ellipse cx="37" cy="32" rx="4.4" ry="2.7" fill="var(--cat-a-body)" />
        <circle cx="15.8" cy="32.2" r="0.65" fill="var(--cat-a-eye)" opacity="0.28" />
        <circle cx="18.2" cy="32.2" r="0.65" fill="var(--cat-a-eye)" opacity="0.28" />
        <circle cx="35.8" cy="32.2" r="0.65" fill="var(--cat-a-eye)" opacity="0.28" />
        <circle cx="38.2" cy="32.2" r="0.65" fill="var(--cat-a-eye)" opacity="0.28" />
      </svg>
    </button>
  );
}

/**
 * Larger, sharper Bongo-inspired coding cat tapping behind a detailed minimal laptop
 * with a glowing emerald terminal `>_` mark on the lid.
 */
export function BongoCat({ className = '' }: { className?: string }) {
  return (
    <div className={`select-none ${className}`} aria-hidden="true">
      <svg
        width="102"
        height="62"
        viewBox="0 0 102 62"
        fill="none"
        className="block overflow-visible"
      >
        {/* Subtle wagging tail behind body */}
        <path
          d="M74 52 C85 50, 88 38, 82 32"
          stroke="var(--cat-a-body)"
          strokeWidth="5.2"
          strokeLinecap="round"
          className="cute-tail-sway"
        />

        {/* Cat ears */}
        <path d="M27 25 L23 5 L41 16 Z" fill="var(--cat-a-body)" />
        <path d="M75 25 L79 5 L61 16 Z" fill="var(--cat-a-body)" />
        <path d="M30.5 22 L28.2 10.8 L38 16.8 Z" fill="#f4a8b8" opacity="0.7" />
        <path d="M71.5 22 L73.8 10.8 L64 16.8 Z" fill="#f4a8b8" opacity="0.7" />

        {/* Round chubby head & shoulders */}
        <path
          d="M20 55 C20 27, 30 14, 51 14 C72 14, 82 27, 82 55 Z"
          fill="var(--cat-a-body)"
        />

        {/* Blush cheeks */}
        <ellipse cx="34" cy="33.5" rx="3.8" ry="2.1" fill="#f472b6" opacity="0.34" />
        <ellipse cx="68" cy="33.5" rx="3.8" ry="2.1" fill="#f472b6" opacity="0.34" />

        {/* Whiskers */}
        <path
          d="M24 31 L14 29.2 M24 34.5 L14 36 M78 31 L88 29.2 M78 34.5 L88 36"
          stroke="var(--cat-a-body)"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.55"
        />

        {/* Focused blinking eyes */}
        <g className="cute-blink">
          <circle cx="41" cy="28" r="3.1" fill="var(--cat-a-eye)" />
          <circle cx="61" cy="28" r="3.1" fill="var(--cat-a-eye)" />
          <circle cx="42.1" cy="26.9" r="1" fill="#10b981" opacity="0.85" />
          <circle cx="62.1" cy="26.9" r="1" fill="#10b981" opacity="0.85" />
        </g>

        {/* Tiny pink nose & cute focused mouth */}
        <ellipse cx="51" cy="31.5" rx="1.9" ry="1.3" fill="#f4a8b8" />
        <path
          d="M47.2 34.2 Q49.1 36.2 51 34 Q52.9 36.2 54.8 34.2"
          stroke="var(--cat-a-eye)"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
          opacity="0.8"
        />

        {/* Alternating tapping paws resting above laptop rim */}
        <g className="cute-paw-l">
          <ellipse cx="31" cy="40.5" rx="6.2" ry="4" fill="var(--cat-a-body)" />
          <path
            d="M28.5 40.5 V42.2 M31 40.6 V42.4 M33.5 40.5 V42.2"
            stroke="var(--cat-a-eye)"
            strokeWidth="1.1"
            strokeLinecap="round"
            opacity="0.28"
          />
        </g>
        <g className="cute-paw-r">
          <ellipse cx="71" cy="40.5" rx="6.2" ry="4" fill="var(--cat-a-body)" />
          <path
            d="M68.5 40.5 V42.2 M71 40.6 V42.4 M73.5 40.5 V42.2"
            stroke="var(--cat-a-eye)"
            strokeWidth="1.1"
            strokeLinecap="round"
            opacity="0.28"
          />
        </g>

        {/* Detailed minimalist laptop lid */}
        <rect
          x="27"
          y="39"
          width="48"
          height="20.5"
          rx="3.2"
          fill="#18181b"
          stroke="#52525b"
          strokeWidth="1.2"
        />
        {/* Subtle top rim highlight on laptop lid */}
        <line
          x1="31"
          y1="41.4"
          x2="71"
          y2="41.4"
          stroke="#a1a1aa"
          strokeWidth="0.9"
          strokeLinecap="round"
          opacity="0.35"
        />
        {/* Glowing emerald terminal `>_` mark on laptop lid */}
        <g className="cute-laptop-dot">
          <path
            d="M45 47.2 L48.5 49.5 L45 51.8"
            stroke="#10b981"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line
            x1="51.2"
            y1="52.2"
            x2="56.6"
            y2="52.2"
            stroke="#10b981"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
        {/* Sleek laptop base resting flush on divider */}
        <rect x="21" y="58.6" width="60" height="3.2" rx="1.6" fill="#3f3f46" />
      </svg>
    </div>
  );
}

/**
 * Larger calm happy loaf cat with ^ ^ eyes resting flush on the About divider.
 */
export function HappyLoafCat({ className = '' }: { className?: string }) {
  return (
    <div className={`select-none ${className}`} aria-hidden="true">
      <svg
        width="80"
        height="44"
        viewBox="0 0 58 32"
        fill="none"
        className="block overflow-visible"
      >
        {/* Gently wagging tail */}
        <path
          d="M46 27 C54 26, 56 16, 50 12"
          stroke="var(--cat-a-body)"
          strokeWidth="4.6"
          strokeLinecap="round"
          className="cute-tail-sway"
        />
        <g className="cute-breathe">
          {/* Ears */}
          <path d="M12 16 L11 5 L20 11 Z" fill="var(--cat-a-body)" />
          <path d="M36 16 L37 5 L28 11 Z" fill="var(--cat-a-body)" />
          <path d="M13.5 14 L13 8 L18 11.2 Z" fill="#f4a8b8" opacity="0.65" />
          <path d="M34.5 14 L35 8 L30 11.2 Z" fill="#f4a8b8" opacity="0.65" />
          {/* Rounded loaf body */}
          <path
            d="M8 31.5 C7 16, 15 9.5, 25 9.5 C39 9.5, 49 16, 48 31.5 Z"
            fill="var(--cat-a-body)"
          />
          {/* Happy ^ ^ eyes */}
          <path
            d="M17.2 19.8 Q19.5 17 21.8 19.8"
            stroke="var(--cat-a-eye)"
            strokeWidth="1.7"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M27.2 19.8 Q29.5 17 31.8 19.8"
            stroke="var(--cat-a-eye)"
            strokeWidth="1.7"
            strokeLinecap="round"
            fill="none"
          />
          {/* Soft blush & nose */}
          <ellipse cx="15" cy="22.5" rx="2" ry="1.1" fill="#f472b6" opacity="0.38" />
          <ellipse cx="34" cy="22.5" rx="2" ry="1.1" fill="#f472b6" opacity="0.38" />
          <circle cx="24.5" cy="21.5" r="0.95" fill="#f4a8b8" />
          {/* Emerald collar bell dot */}
          <circle cx="24.5" cy="27.2" r="1.8" fill="#10b981" />
        </g>
      </svg>
    </div>
  );
}
