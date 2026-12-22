import { useEffect, useLayoutEffect, useRef, useState } from 'react';

export type TabId = 'home' | 'projects' | 'activity' | 'about';

export const TABS: Array<{ id: TabId; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'projects', label: 'Projects' },
  { id: 'activity', label: 'Activity' },
  { id: 'about', label: 'About' },
];

interface FloatingTabsProps {
  active: TabId;
  onChange: (id: TabId) => void;
}

/**
 * Floating frosted-glass sliding pill tabs modeled after Emil Kowalski / Rauno Freiberg / Framer.
 * Uses a clipped high-contrast overlay layer so text color smoothly wipes as the pill glides.
 */
export function FloatingTabs({ active, onChange }: FloatingTabsProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [clip, setClip] = useState<{ left: number; right: number }>({ left: 0, right: 0 });
  const [ready, setReady] = useState(false);

  const measure = () => {
    const container = listRef.current;
    const btn = btnRefs.current[active];
    if (!container || !btn) return;
    const cRect = container.getBoundingClientRect();
    const bRect = btn.getBoundingClientRect();
    const left = Math.max(0, bRect.left - cRect.left);
    const right = Math.max(0, cRect.right - bRect.right);
    setClip({ left, right });
    setReady(true);
  };

  useLayoutEffect(() => {
    measure();
  }, [active]);

  useEffect(() => {
    window.addEventListener('resize', measure);
    const id = window.setTimeout(measure, 120);
    return () => {
      window.removeEventListener('resize', measure);
      window.clearTimeout(id);
    };
  }, [active]);

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = TABS[(idx + 1) % TABS.length];
      onChange(next.id);
      btnRefs.current[next.id]?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = TABS[(idx - 1 + TABS.length) % TABS.length];
      onChange(prev.id);
      btnRefs.current[prev.id]?.focus();
    }
  };

  return (
    <nav
      aria-label="Primary navigation"
      className="no-print socials-dock-surface relative inline-flex items-center rounded-full p-1.5"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <div ref={listRef} role="tablist" className="relative flex items-center gap-0.5">
        {/* Base muted labels */}
        {TABS.map((tab, idx) => (
          <button
            key={tab.id}
            ref={(el) => {
              btnRefs.current[tab.id] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active === tab.id}
            tabIndex={active === tab.id ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className="pressable relative z-10 cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-[12.5px] font-medium tracking-[-0.01em] text-zinc-600 transition-colors hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 sm:px-5 sm:text-[13px] dark:text-zinc-300 dark:hover:text-white dark:focus-visible:ring-emerald-400/70"
          >
            {tab.label}
          </button>
        ))}

        {/* Clipped active pill overlay — glides smoothly with automatic text inversion */}
        <div
          aria-hidden="true"
          style={{
            clipPath: `inset(0 ${clip.right}px 0 ${clip.left}px round 9999px)`,
            opacity: ready ? 1 : 0,
          }}
          className="pointer-events-none absolute inset-0 z-20 flex items-center gap-0.5 bg-zinc-950 shadow-[0_4px_14px_rgba(9,9,11,0.28)] transition-[clip-path,opacity] duration-[420ms] ease-[cubic-bezier(0.16,1,0.3,1)] dark:bg-zinc-50 dark:shadow-[0_3px_12px_rgba(255,255,255,0.18)]"
        >
          {TABS.map((tab) => (
            <span
              key={tab.id}
              className="whitespace-nowrap rounded-full px-4 py-2 text-[12.5px] font-semibold tracking-[-0.01em] text-zinc-50 sm:px-5 sm:text-[13px] dark:text-zinc-950"
            >
              {tab.label}
            </span>
          ))}
        </div>
      </div>
    </nav>
  );
}
