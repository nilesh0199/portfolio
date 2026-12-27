import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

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

interface BoxMetrics {
  left: number;
  right: number;
  width: number;
}

/**
 * Liquid-glass floating pill navigation bar combining:
 * - Optical glass surface with deeper elevation on scroll
 * - Magnetic hover spotlight pill gliding beneath the hovered tab
 * - Elastic spring-gliding monochrome pill with automatic GPU clip-path text inversion
 */
export function FloatingTabs({ active, onChange }: FloatingTabsProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [activeBox, setActiveBox] = useState<BoxMetrics>({ left: 0, right: 0, width: 0 });
  const [hoverBox, setHoverBox] = useState<{ left: number; width: number } | null>(null);
  const [ready, setReady] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const measure = useCallback(() => {
    const container = listRef.current;
    const btn = btnRefs.current[active];
    if (!container || !btn) return;
    const cRect = container.getBoundingClientRect();
    const bRect = btn.getBoundingClientRect();
    const left = Math.max(0, bRect.left - cRect.left);
    const right = Math.max(0, cRect.right - bRect.right);
    setActiveBox({ left, right, width: bRect.width });
    setReady(true);
  }, [active]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  useEffect(() => {
    window.addEventListener('resize', measure);
    const t = window.setTimeout(measure, 120);
    const onFonts = () => measure();
    document.fonts?.ready.then(onFonts).catch(() => {});

    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined' && listRef.current) {
      observer = new ResizeObserver(measure);
      observer.observe(listRef.current);
    }

    return () => {
      window.removeEventListener('resize', measure);
      window.clearTimeout(t);
      observer?.disconnect();
    };
  }, [measure]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleHover = (id: TabId) => {
    if (id === active) {
      setHoverBox(null);
      return;
    }
    const container = listRef.current;
    const btn = btnRefs.current[id];
    if (!container || !btn) return;
    const cRect = container.getBoundingClientRect();
    const bRect = btn.getBoundingClientRect();
    setHoverBox({ left: Math.max(0, bRect.left - cRect.left), width: bRect.width });
  };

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
      data-scrolled={scrolled ? 'true' : 'false'}
      className="no-print liquid-glass-nav pointer-events-auto relative inline-flex items-center rounded-full p-1.5"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <div
        ref={listRef}
        role="tablist"
        onMouseLeave={() => setHoverBox(null)}
        className="relative flex items-center gap-0.5"
      >
        {/* Magnetic subtle hover spotlight pill */}
        <span
          aria-hidden="true"
          style={{
            transform: `translateX(${hoverBox ? hoverBox.left : activeBox.left}px)`,
            width: `${hoverBox ? hoverBox.width : activeBox.width}px`,
            opacity: hoverBox ? 1 : 0,
          }}
          className="pointer-events-none absolute inset-y-0 left-0 z-0 rounded-full bg-zinc-900/[0.06] transition-[transform,width,opacity] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] dark:bg-white/[0.09]"
        />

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
            onMouseEnter={() => handleHover(tab.id)}
            onFocus={() => handleHover(tab.id)}
            onBlur={() => setHoverBox(null)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className="pressable relative z-10 cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12.5px] font-medium tracking-[-0.01em] text-zinc-600 transition-colors hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/30 sm:px-5 sm:py-2 sm:text-[13px] dark:text-zinc-300 dark:hover:text-white dark:focus-visible:ring-white/40"
          >
            {tab.label}
          </button>
        ))}

        {/* Clipped high-contrast active pill — elastic glide with crisp text inversion */}
        <div
          aria-hidden="true"
          style={{
            clipPath: `inset(0 ${activeBox.right}px 0 ${activeBox.left}px round 9999px)`,
            opacity: ready ? 1 : 0,
          }}
          className="pointer-events-none absolute inset-0 z-20 flex items-center gap-0.5 bg-zinc-950 shadow-[0_6px_18px_-6px_rgba(9,9,11,0.45)] transition-[clip-path,opacity] duration-[440ms] ease-[cubic-bezier(0.22,1.15,0.36,1)] dark:bg-zinc-50 dark:shadow-[0_4px_16px_-4px_rgba(255,255,255,0.28)]"
        >
          {TABS.map((tab) => (
            <span
              key={tab.id}
              className="whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold tracking-[-0.01em] text-zinc-50 sm:px-5 sm:py-2 sm:text-[13px] dark:text-zinc-950"
            >
              {tab.label}
            </span>
          ))}
        </div>
      </div>
    </nav>
  );
}
