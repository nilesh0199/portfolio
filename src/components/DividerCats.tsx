import { useState } from 'react';

interface CatSvgProps {
  body: string;
  bodyShade: string;
  eye: string;
  earInner: string;
  collar: string;
}

function PixelCatSvg({ body, bodyShade, eye, earInner, collar }: CatSvgProps) {
  return (
    <svg
      width="28"
      height="22"
      viewBox="0 0 14 11"
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="block"
    >
      {/* Ears */}
      <rect x="8" y="0" width="1" height="2" fill={body} />
      <rect x="11" y="0" width="1" height="2" fill={body} />
      <rect x="8" y="1" width="1" height="1" fill={earInner} opacity="0.65" />
      <rect x="11" y="1" width="1" height="1" fill={earInner} opacity="0.65" />
      {/* Tail (animated wag) */}
      <g className="cat-tail">
        <rect x="0" y="2" width="1" height="2" fill={bodyShade} />
        <rect x="1" y="3" width="1" height="2" fill={bodyShade} />
        <rect x="2" y="4" width="1" height="2" fill={body} />
      </g>
      {/* Head */}
      <rect x="7" y="2" width="6" height="4" fill={body} />
      {/* Blinking eyes */}
      <g className="cat-eyes">
        <rect x="9" y="3" width="1" height="1" fill={eye} />
        <rect x="11" y="3" width="1" height="1" fill={eye} />
      </g>
      {/* Tiny nose */}
      <rect x="10" y="4" width="1" height="1" fill={earInner} opacity="0.8" />
      {/* Collar */}
      <rect x="7" y="5" width="4" height="1" fill={collar} />
      {/* Body */}
      <rect x="3" y="5" width="6" height="3" fill={body} />
      <rect x="2" y="6" width="8" height="2" fill={bodyShade} />
      {/* Stepping legs */}
      <g className="cat-legs-a">
        <rect x="3" y="8" width="1" height="3" fill={bodyShade} />
        <rect x="8" y="8" width="1" height="3" fill={body} />
      </g>
      <g className="cat-legs-b">
        <rect x="5" y="8" width="1" height="3" fill={body} />
        <rect x="10" y="8" width="1" height="2" fill={bodyShade} />
      </g>
    </svg>
  );
}

/**
 * Two cute minimal monochrome pixel cats strolling continuously along the hairline divider.
 * Never pauses on hover; clicking either cat makes it hop with a tiny heart.
 */
export function DividerCats() {
  const [hopA, setHopA] = useState(0);
  const [hopB, setHopB] = useState(0);

  const triggerHop = (which: 'a' | 'b') => {
    if (which === 'a') {
      setHopA((c) => c + 1);
      window.setTimeout(() => setHopA((c) => (c > 0 ? -Math.abs(c) : c)), 640);
    } else {
      setHopB((c) => c + 1);
      window.setTimeout(() => setHopB((c) => (c > 0 ? -Math.abs(c) : c)), 640);
    }
  };

  return (
    <div className="relative w-full py-1">
      {/* Razor-thin divider track */}
      <div className="h-px w-full bg-zinc-300/80 dark:bg-zinc-800/75" />

      {/* First walking cat (adaptive charcoal/cream + emerald collar) */}
      <div className="cat-patrol-a absolute bottom-[5px] left-0 z-10">
        <button
          type="button"
          onClick={() => triggerHop('a')}
          title="Say hi"
          aria-label="Pet the emerald-collared cat"
          className={`relative block cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-none ${
            hopA > 0 ? 'cat-hop' : ''
          }`}
        >
          {hopA > 0 && (
            <span
              key={hopA}
              aria-hidden="true"
              className="cat-heart pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 text-[10px] leading-none text-emerald-600 dark:text-emerald-400"
            >
              ♥
            </span>
          )}
          <PixelCatSvg
            body="var(--cat-a-body)"
            bodyShade="var(--cat-a-shade)"
            eye="var(--cat-a-eye)"
            earInner="#f472b6"
            collar="#10b981"
          />
        </button>
      </div>

      {/* Second walking cat (adaptive slate + amber collar, opposite pace) */}
      <div className="cat-patrol-b absolute bottom-[5px] left-0 z-10">
        <button
          type="button"
          onClick={() => triggerHop('b')}
          title="Say hi"
          aria-label="Pet the amber-collared cat"
          className={`relative block cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-none ${
            hopB > 0 ? 'cat-hop' : ''
          }`}
        >
          {hopB > 0 && (
            <span
              key={hopB}
              aria-hidden="true"
              className="cat-heart pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 text-[10px] leading-none text-amber-600 dark:text-amber-400"
            >
              ♥
            </span>
          )}
          <PixelCatSvg
            body="var(--cat-b-body)"
            bodyShade="var(--cat-b-shade)"
            eye="var(--cat-b-eye)"
            earInner="#f59e0b"
            collar="#f59e0b"
          />
        </button>
      </div>
    </div>
  );
}
