import { Alignment, Fit, Layout, StateMachineInputType, useRive } from '@rive-app/react-canvas';
import { useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import type { Theme } from './ThemeToggle';

interface RiveThemeToggleProps {
  theme: Theme;
  onChange: (next: Theme) => void;
  src?: string;
  stateMachine?: string;
}

/**
 * Seenu's Rive Cat Toggle (`State Machine 1`, inputs: `Hover` boolean & `Click` trigger)
 * paired with the native View Transitions API circular reveal from the button center.
 */
export function RiveThemeToggle({
  theme,
  onChange,
  src = '/cat-toggle.riv',
  stateMachine = 'State Machine 1',
}: RiveThemeToggleProps) {
  const isDark = theme === 'dark';
  const smNameRef = useRef<string>(stateMachine);
  const syncedInitialRef = useRef(false);

  const { rive, RiveComponent } = useRive({
    src,
    stateMachines: stateMachine,
    autoplay: true,
    layout: new Layout({
      fit: Fit.Contain,
      alignment: Alignment.Center,
    }),
  });

  // Start state machine and sync initial switch side once if booting in dark mode
  useEffect(() => {
    if (!rive) return;
    const sm = rive.stateMachineNames.includes(stateMachine)
      ? stateMachine
      : rive.stateMachineNames[0];
    if (!sm) return;
    smNameRef.current = sm;
    if (!rive.isPlaying) rive.play(sm);

    if (!syncedInitialRef.current) {
      syncedInitialRef.current = true;
      if (isDark) {
        const inputs = rive.stateMachineInputs(sm);
        const clickInput = inputs?.find((i) => i.name === 'Click' && i.type === StateMachineInputType.Trigger);
        clickInput?.fire();
      }
    }
  }, [rive, stateMachine, isDark]);

  const setHover = (hovered: boolean) => {
    if (!rive) return;
    const inputs = rive.stateMachineInputs(smNameRef.current);
    const hoverInput = inputs?.find((i) => i.name === 'Hover' && i.type === StateMachineInputType.Boolean);
    if (hoverInput) hoverInput.value = hovered;
  };

  const handleToggle = async (e: React.MouseEvent<HTMLButtonElement>) => {
    const next: Theme = isDark ? 'light' : 'dark';
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    // Trigger Seenu's cat toggle animation
    if (rive) {
      const inputs = rive.stateMachineInputs(smNameRef.current);
      const clickInput = inputs?.find((i) => i.name === 'Click' && i.type === StateMachineInputType.Trigger);
      clickInput?.fire();
    }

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
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className="pressable relative inline-flex h-[32px] w-[52px] cursor-pointer items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-zinc-300/80 shadow-xs hover:ring-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 dark:ring-white/20 dark:shadow-none dark:hover:ring-white/35"
    >
      <RiveComponent className="pointer-events-none h-[116px] w-[116px] shrink-0 translate-y-[4px]" />
    </button>
  );
}
