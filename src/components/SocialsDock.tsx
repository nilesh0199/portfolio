import { useEffect, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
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
    case 'x':
      return (
        <svg viewBox="0 0 24 24" className="h-[16px] w-[16px]" fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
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
  email: 'bg-emerald-600 text-white shadow-[0_6px_18px_rgba(5,150,105,0.34)] dark:bg-emerald-500 dark:text-zinc-950 dark:shadow-[0_6px_18px_rgba(16,185,129,0.38)]',
  github: 'bg-zinc-950 text-white shadow-[0_6px_18px_rgba(9,9,11,0.28)] dark:bg-zinc-50 dark:text-zinc-950 dark:shadow-[0_6px_18px_rgba(255,255,255,0.16)]',
  linkedin: 'bg-[#0a66c2] text-white shadow-[0_6px_18px_rgba(10,102,194,0.36)]',
  x: 'bg-zinc-900 text-white shadow-[0_6px_18px_rgba(9,9,11,0.28)] dark:bg-zinc-950 dark:text-zinc-50 dark:ring-1 dark:ring-white/22 dark:shadow-[0_6px_18px_rgba(0,0,0,0.45)]',
  dev: 'bg-zinc-200 text-zinc-950 ring-1 ring-black/12 dark:bg-zinc-800 dark:text-zinc-50 dark:ring-white/18',
};

/**
 * Floating frosted-glass socials capsule inspired by pixelwrld.co.
 * Rests as a minimal "..." pill; smoothly morphs open on hover (desktop)
 * or tap (mobile/keyboard) to reveal rounded-square social badges.
 */
export function SocialsDock() {
  const [expanded, setExpanded] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [isTouch, setIsTouch] = useState(false);
  const [isNarrow, setIsNarrow] = useState(false);
  const dockRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleEmailClick = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(PROFILE.email).catch(() => {});
    }
    setCopiedEmail(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedEmail(false), 2000);
  };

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
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (dockRef.current && !dockRef.current.contains(e.target as Node)) {
        setExpanded(false);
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
    if (!isTouch && !isNarrow) setExpanded(false);
  };

  const handleCollapsedClick = () => {
    setExpanded(true);
  };

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    setExpanded(false);
  };

  return (
    <div
      ref={dockRef}
      data-swipe-ignore
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="no-print fixed bottom-5 left-1/2 z-40 -translate-x-1/2 sm:bottom-8"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <div
        role={expanded ? 'region' : undefined}
        aria-label="Social links dock"
        className={`socials-dock-surface socials-dock-morph relative overflow-hidden transition-[width,height,border-radius,padding,transform] ${
          expanded
            ? 'duration-[640ms] delay-0 ease-[cubic-bezier(0.22,1,0.36,1)] h-[118px] w-[min(316px,calc(100vw-28px))] rounded-[24px] px-4 pt-9 pb-3.5 sm:h-[108px] sm:w-[364px] sm:rounded-[28px] sm:px-6 sm:pt-4 sm:pb-4'
            : 'duration-[420ms] delay-[90ms] ease-[cubic-bezier(0.4,0,0.2,1)] h-[32px] w-[68px] cursor-pointer rounded-full hover:scale-[1.06] active:scale-[0.94]'
        }`}
      >
        {/* Close button shown only on mobile / touch / narrow screens — fades in with buttons once expanded */}
        {(isTouch || isNarrow) && (
          <button
            type="button"
            onClick={handleClose}
            tabIndex={expanded ? 0 : -1}
            aria-label="Close social links"
            className={`absolute top-2.5 right-3 z-20 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-black/8 text-zinc-700 transition-opacity hover:bg-black/14 hover:text-zinc-950 active:scale-95 dark:bg-white/12 dark:text-zinc-200 dark:hover:bg-white/20 dark:hover:text-white ${
              expanded
                ? 'opacity-100 delay-[240ms] duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
                : 'pointer-events-none opacity-0 delay-0 duration-[120ms] ease-[cubic-bezier(0.4,0,1,1)]'
            }`}
          >
            <X className="h-3 w-3" />
          </button>
        )}

        {/* Collapsed 3-dots trigger */}
        <button
          type="button"
          onClick={handleCollapsedClick}
          aria-expanded={expanded}
          aria-label="Open social links"
          className={`absolute inset-0 flex items-center justify-center rounded-full transition-opacity ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 ${
            expanded
              ? 'pointer-events-none duration-[120ms] delay-0 opacity-0'
              : 'duration-[200ms] delay-[340ms] opacity-100'
          }`}
        >
          <svg
            width="32"
            height="6"
            viewBox="0 0 32 6"
            fill="none"
            aria-hidden="true"
            className="text-zinc-600 dark:text-zinc-300"
          >
            <circle cx="3" cy="3" r="2.2" fill="currentColor" />
            <circle cx="16" cy="3" r="2.2" fill="currentColor" />
            <circle cx="29" cy="3" r="2.2" fill="currentColor" />
          </svg>
        </button>

        {/* Expanded socials layout — all 5 buttons enter together once the capsule has opened */}
        <div
          className={`flex h-full flex-col items-center justify-center transition-[opacity,transform] ${
            expanded
              ? 'opacity-100 translate-y-0 scale-100 duration-[260ms] delay-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
              : 'pointer-events-none opacity-0 translate-y-1.5 scale-[0.96] duration-[140ms] delay-0 ease-[cubic-bezier(0.4,0,1,1)]'
          }`}
        >
          <div className="flex w-full items-start justify-center gap-3.5 sm:gap-6">
            {SOCIALS.map((social) => {
              const isEmailCopied = social.id === 'email' && copiedEmail;
              return (
                <a
                  key={social.id}
                  href={social.href}
                  target={social.external ? '_blank' : undefined}
                  rel={social.external ? 'noopener noreferrer' : undefined}
                  onClick={social.id === 'email' ? handleEmailClick : undefined}
                  title={social.id === 'email' ? `Email ${PROFILE.email} (also copies address)` : social.label}
                  tabIndex={expanded ? 0 : -1}
                  className="group flex flex-col items-center gap-2 text-zinc-700 transition-colors duration-150 hover:text-zinc-950 focus-visible:outline-none dark:text-zinc-200 dark:hover:text-white"
                >
                  <span
                    className={`flex h-[40px] w-[40px] items-center justify-center rounded-xl transition-transform duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1 group-hover:scale-105 group-active:scale-95 group-focus-visible:ring-2 group-focus-visible:ring-emerald-500 sm:h-[42px] sm:w-[42px] ${BADGE_STYLE[social.id]}`}
                  >
                    {isEmailCopied ? <Check className="h-[19px] w-[19px]" aria-hidden="true" /> : <SocialGlyph id={social.id} />}
                  </span>
                  <span
                    className={`whitespace-nowrap text-[12px] font-medium tracking-[-0.01em] transition-colors ${
                      isEmailCopied
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-zinc-800 group-hover:text-zinc-950 dark:text-zinc-200 dark:group-hover:text-white'
                    }`}
                  >
                    {isEmailCopied ? 'Copied' : social.label}
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
