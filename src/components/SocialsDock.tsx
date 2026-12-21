import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { PROFILE, SOCIALS, type SocialLink } from '../data/portfolio';

function SocialGlyph({ id }: { id: SocialLink['id'] }) {
  switch (id) {
    case 'email':
      return (
        <svg viewBox="0 0 24 24" className="h-[19px] w-[19px]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="3" />
          <path d="M4 7.5 12 13l8-5.5" />
        </svg>
      );
    case 'github':
      return (
        <svg viewBox="0 0 24 24" className="h-[19px] w-[19px]" fill="currentColor" aria-hidden="true">
          <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true">
          <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.07 12.11 17.07 13.6V19.5H20.44V13.02Z" />
        </svg>
      );
    case 'dev':
      return (
        <span className="font-sans text-[11px] font-bold tracking-tight" aria-hidden="true">
          DEV
        </span>
      );
  }
}

const BADGE_STYLE: Record<SocialLink['id'], string> = {
  email: 'bg-emerald-500 text-white shadow-[0_6px_18px_rgba(16,185,129,0.3)] dark:text-zinc-950 dark:shadow-[0_6px_18px_rgba(34,197,94,0.35)]',
  github: 'bg-zinc-900 text-white shadow-[0_6px_18px_rgba(24,24,27,0.22)] dark:bg-zinc-100 dark:text-zinc-950 dark:shadow-[0_6px_18px_rgba(255,255,255,0.14)]',
  linkedin: 'bg-[#0a66c2] text-white shadow-[0_6px_18px_rgba(10,102,194,0.32)]',
  dev: 'bg-zinc-200 text-zinc-900 ring-1 ring-black/10 dark:bg-zinc-800 dark:text-zinc-100 dark:ring-white/15',
};

/**
 * Floating frosted-glass socials capsule inspired by pixelwrld.co.
 * Rests as a minimal "..." pill; smoothly morphs open on hover (desktop)
 * or tap (mobile/keyboard) to reveal circular social badges.
 */
export function SocialsDock() {
  const [expanded, setExpanded] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [isTouch, setIsTouch] = useState(false);
  const [isNarrow, setIsNarrow] = useState(false);
  const dockRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const touchMq = window.matchMedia('(hover: none), (pointer: coarse)');
    const narrowMq = window.matchMedia('(max-width: 1023px)');
    const sync = () => {
      setIsTouch(touchMq.matches);
      setIsNarrow(narrowMq.matches);
    };
    sync();
    touchMq.addEventListener('change', sync);
    narrowMq.addEventListener('change', sync);
    return () => {
      touchMq.removeEventListener('change', sync);
      narrowMq.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    if (!expanded) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExpanded(false);
        setPinned(false);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (dockRef.current && !dockRef.current.contains(e.target as Node)) {
        setExpanded(false);
        setPinned(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [expanded]);

  const handleMouseEnter = () => {
    if (!isTouch) setExpanded(true);
  };

  const handleMouseLeave = () => {
    if (!isTouch && !pinned) setExpanded(false);
  };

  const handleCollapsedClick = () => {
    setExpanded(true);
    setPinned(true);
  };

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    setExpanded(false);
    setPinned(false);
  };

  return (
    <div
      ref={dockRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="no-print fixed bottom-5 left-1/2 z-40 -translate-x-1/2 sm:bottom-8"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <div
        role={expanded ? 'region' : undefined}
        aria-label="Social links dock"
        className={`socials-dock-surface socials-dock-morph relative overflow-hidden transition-[width,height,border-radius,padding,transform] duration-[460ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
          expanded
            ? 'h-[150px] w-[356px] rounded-[28px] px-5 pt-6 pb-3.5 sm:h-[148px] sm:w-[376px] sm:rounded-[34px] sm:px-7 sm:pt-5'
            : 'h-[32px] w-[68px] cursor-pointer rounded-full hover:scale-[1.06] active:scale-[0.94]'
        }`}
      >
        {/* Collapsed 3-dots trigger */}
        <button
          type="button"
          onClick={handleCollapsedClick}
          aria-expanded={expanded}
          aria-label="Open social links"
          className={`absolute inset-0 flex items-center justify-center transition-opacity duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 rounded-full ${
            expanded ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        >
          <svg
            width="32"
            height="6"
            viewBox="0 0 32 6"
            fill="none"
            aria-hidden="true"
            className="text-zinc-500/80 dark:text-zinc-300/75"
          >
            <circle cx="3" cy="3" r="2.2" fill="currentColor" />
            <circle cx="16" cy="3" r="2.2" fill="currentColor" />
            <circle cx="29" cy="3" r="2.2" fill="currentColor" />
          </svg>
        </button>

        {/* Expanded socials layout */}
        <div
          className={`flex h-full flex-col items-center justify-between transition-all duration-[360ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
            expanded
              ? 'opacity-100 delay-100 translate-y-0 scale-100'
              : 'pointer-events-none opacity-0 translate-y-2.5 scale-95'
          }`}
        >
          {/* Close button shown on touch, narrow viewports, or when clicked open */}
          {(isTouch || pinned || isNarrow) && (
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close social links"
              className="pressable absolute top-2.5 right-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/6 text-zinc-600 hover:bg-black/12 hover:text-zinc-950 dark:bg-white/8 dark:text-zinc-300 dark:hover:bg-white/15 dark:hover:text-white"
            >
              <X className="h-3 w-3" />
            </button>
          )}

          <div className="flex w-full items-start justify-center gap-5 pt-1 sm:gap-7">
            {SOCIALS.map((social, idx) => (
              <a
                key={social.id}
                href={social.href}
                target={social.external ? '_blank' : undefined}
                rel={social.external ? 'noopener noreferrer' : undefined}
                tabIndex={expanded ? 0 : -1}
                style={{
                  transitionDelay: expanded ? `${85 + idx * 45}ms` : '0ms',
                }}
                className={`group pressable flex flex-col items-center gap-2 text-zinc-600 transition-all duration-[360ms] ease-[cubic-bezier(0.16,1,0.3,1)] hover:text-zinc-950 focus-visible:outline-none dark:text-zinc-300 dark:hover:text-white ${
                  expanded ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
                }`}
              >
                <span
                  className={`flex h-[42px] w-[42px] items-center justify-center rounded-full transition-transform duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1 group-hover:scale-105 group-active:scale-95 group-focus-visible:ring-2 group-focus-visible:ring-emerald-500 ${BADGE_STYLE[social.id]}`}
                >
                  <SocialGlyph id={social.id} />
                </span>
                <span className="whitespace-nowrap text-[12px] font-medium tracking-[-0.01em] text-zinc-700 transition-colors group-hover:text-zinc-950 dark:text-zinc-300/90 dark:group-hover:text-white">
                  {social.label}
                </span>
              </a>
            ))}
          </div>

          <p className="text-[11px] font-medium tracking-[0.01em] text-zinc-500">
            {PROFILE.domain} · © {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </div>
  );
}
