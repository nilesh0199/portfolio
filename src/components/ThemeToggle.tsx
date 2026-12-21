import { flushSync } from 'react-dom';

export type Theme = 'light' | 'dark';

interface ThemeToggleProps {
  theme: Theme;
  onChange: (next: Theme) => void;
}

/**
 * Animated Sun/Moon morph toggle inspired by Magic UI AnimatedThemeToggler & toggles.dev,
 * using the native View Transitions API for a smooth expanding circle reveal from the click point.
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
      if (meta) meta.setAttribute('content', next === 'dark' ? '#09090b' : '#f7f7f4');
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
          duration: 560,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      );
    } catch {
      // Fallback already applied
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className="pressable relative inline-flex h-[28px] w-[28px] cursor-pointer items-center justify-center rounded-md border border-zinc-300/80 bg-white/80 text-zinc-600 shadow-xs hover:border-zinc-400 hover:bg-white hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 dark:border-zinc-800/90 dark:bg-zinc-900/50 dark:text-zinc-400 dark:shadow-none dark:hover:border-zinc-700 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
    >
      <svg
        viewBox="0 0 24 24"
        width="14"
        height="14"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="overflow-visible transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{ transform: isDark ? 'rotate(40deg)' : 'rotate(90deg)' }}
      >
        <mask id="theme-moon-mask">
          <rect x="0" y="0" width="24" height="24" fill="white" />
          <circle
            cx={isDark ? '12' : '24'}
            cy={isDark ? '4' : '0'}
            r={isDark ? '9' : '0'}
            fill="black"
            style={{
              transition:
                'cx 500ms cubic-bezier(0.16, 1, 0.3, 1), cy 500ms cubic-bezier(0.16, 1, 0.3, 1), r 500ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />
        </mask>
        <circle
          cx="12"
          cy="12"
          r={isDark ? '8.5' : '4.5'}
          fill="currentColor"
          stroke="none"
          mask="url(#theme-moon-mask)"
          style={{
            transition: 'r 500ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />
        <g
          style={{
            opacity: isDark ? 0 : 1,
            transform: isDark ? 'scale(0.55)' : 'scale(1)',
            transformOrigin: '12px 12px',
            transition:
              'opacity 320ms ease, transform 480ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <line x1="12" y1="2" x2="12" y2="4.2" />
          <line x1="12" y1="19.8" x2="12" y2="22" />
          <line x1="4.93" y1="4.93" x2="6.49" y2="6.49" />
          <line x1="17.51" y1="17.51" x2="19.07" y2="19.07" />
          <line x1="2" y1="12" x2="4.2" y2="12" />
          <line x1="19.8" y1="12" x2="22" y2="12" />
          <line x1="4.93" y1="19.07" x2="6.49" y2="17.51" />
          <line x1="17.51" y1="6.49" x2="19.07" y2="4.93" />
        </g>
      </svg>
    </button>
  );
}
