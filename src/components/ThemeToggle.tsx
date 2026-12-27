import { Around } from '@theme-toggles/react';
import '@theme-toggles/react/styles/around.css';
import { flushSync } from 'react-dom';

export type Theme = 'light' | 'dark';

interface ThemeToggleProps {
  theme: Theme;
  onChange: (next: Theme) => void;
}

/**
 * Official `Around` theme toggle from toggles.dev (`@theme-toggles/react`)
 * paired with the Magic UI-style View Transitions circular reveal from the button center.
 */
export function ThemeToggle({ theme, onChange }: ThemeToggleProps) {
  const isDark = theme === 'dark';

  const handleToggle = async (e: React.MouseEvent<HTMLButtonElement>) => {
    const next: Theme = isDark ? 'light' : 'dark';
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    const apply = () => {
      const root = document.documentElement;
      root.classList.remove('light', 'dark');
      root.classList.add(next);
      try {
        localStorage.setItem('nileshterminal-theme', next);
      } catch {
        // ignore storage errors
      }
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', next === 'dark' ? '#09090b' : '#efede6');
      onChange(next);
    };

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };

    if (!doc.startViewTransition || reduceMotion) {
      apply();
      return;
    }

    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const transition = doc.startViewTransition(() => {
      flushSync(apply);
    });

    try {
      await transition.ready;
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 480,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      );
    } catch {
      // Fallback already applied
    }
  };

  return (
    <Around
      toggled={isDark}
      duration={500}
      onClick={handleToggle}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className="pressable inline-flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-full border border-[#d6d2c8] bg-[#f8f7f2]/95 text-[19px] text-zinc-800 shadow-[0_1px_3px_rgba(28,25,23,0.07),inset_0_1px_0_rgba(252,251,247,0.9)] backdrop-blur-md hover:border-[#bdb8ac] hover:bg-[#fcfbf7] hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500/50 dark:border-zinc-700/90 dark:bg-zinc-900/90 dark:text-zinc-100 dark:shadow-[0_2px_10px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] dark:hover:border-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-white dark:focus-visible:ring-zinc-400/50"
    />
  );
}
