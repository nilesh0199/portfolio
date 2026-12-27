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
  const sourceWrapRef = useRef<HTMLDivElement>(null);
  const displayCanvasRef = useRef<HTMLCanvasElement>(null);
  const themeTimerRef = useRef<number | null>(null);
  const hoveredRef = useRef(false);
  const buffersRef = useRef<{ size: number; visited: Uint8Array; queue: Int32Array }>({
    size: 0,
    visited: new Uint8Array(0),
    queue: new Int32Array(0),
  });

  const { rive, RiveComponent } = useRive({
    src,
    stateMachines: stateMachine,
    autoplay: true,
    layout: new Layout({
      fit: Fit.Contain,
      alignment: Alignment.Center,
    }),
  });

  // Start state machine cleanly on mount without triggering an unprompted swat animation
  useEffect(() => {
    if (!rive) return;
    const sm = rive.stateMachineNames.includes(stateMachine)
      ? stateMachine
      : rive.stateMachineNames[0];
    if (!sm) return;
    smNameRef.current = sm;
    if (!rive.isPlaying) rive.play(sm);
  }, [rive, stateMachine]);

  // Clear pending theme transition on unmount
  useEffect(() => {
    return () => {
      if (themeTimerRef.current !== null) window.clearTimeout(themeTimerRef.current);
    };
  }, []);

  // Edge flood-fill out the opaque white artboard background so the cat's peeking ears
  // and paw/hand slap animate unclipped over both Light and Dark headers.
  useEffect(() => {
    let rafId = 0;

    const renderFrame = () => {
      const srcCanvas = sourceWrapRef.current?.querySelector('canvas');
      const outCanvas = displayCanvasRef.current;

      if (srcCanvas && outCanvas && srcCanvas.width > 0 && srcCanvas.height > 0) {
        if (outCanvas.width !== srcCanvas.width || outCanvas.height !== srcCanvas.height) {
          outCanvas.width = srcCanvas.width;
          outCanvas.height = srcCanvas.height;
        }

        const ctx = outCanvas.getContext('2d', { willReadFrequently: true });
        if (ctx) {
          const w = outCanvas.width;
          const h = outCanvas.height;
          ctx.clearRect(0, 0, w, h);
          ctx.drawImage(srcCanvas, 0, 0, w, h);

          const img = ctx.getImageData(0, 0, w, h);
          const data = img.data;
          const total = w * h;
          // Reuse typed arrays across frames to avoid GC stutter during the paw animation & theme wipe
          let bufs = buffersRef.current;
          if (bufs.size !== total) {
            bufs = { size: total, visited: new Uint8Array(total), queue: new Int32Array(total) };
            buffersRef.current = bufs;
          } else {
            bufs.visited.fill(0);
          }
          const { visited, queue } = bufs;
          let head = 0;
          let tail = 0;

          const isOuterWhite = (p: number) => {
            const i = p * 4;
            return data[i] >= 249 && data[i + 1] >= 249 && data[i + 2] >= 249;
          };

          // Seed BFS along outer border
          for (let x = 0; x < w; x++) {
            const top = x;
            const bot = (h - 1) * w + x;
            if (!visited[top] && isOuterWhite(top)) {
              visited[top] = 1;
              queue[tail++] = top;
            }
            if (!visited[bot] && isOuterWhite(bot)) {
              visited[bot] = 1;
              queue[tail++] = bot;
            }
          }
          for (let y = 1; y < h - 1; y++) {
            const left = y * w;
            const right = left + (w - 1);
            if (!visited[left] && isOuterWhite(left)) {
              visited[left] = 1;
              queue[tail++] = left;
            }
            if (!visited[right] && isOuterWhite(right)) {
              visited[right] = 1;
              queue[tail++] = right;
            }
          }

          while (head < tail) {
            const p = queue[head++];
            data[p * 4 + 3] = 0;
            const x = p % w;
            const y = (p - x) / w;
            if (x > 0 && !visited[p - 1] && isOuterWhite(p - 1)) {
              visited[p - 1] = 1;
              queue[tail++] = p - 1;
            }
            if (x < w - 1 && !visited[p + 1] && isOuterWhite(p + 1)) {
              visited[p + 1] = 1;
              queue[tail++] = p + 1;
            }
            if (y > 0 && !visited[p - w] && isOuterWhite(p - w)) {
              visited[p - w] = 1;
              queue[tail++] = p - w;
            }
            if (y < h - 1 && !visited[p + w] && isOuterWhite(p + w)) {
              visited[p + w] = 1;
              queue[tail++] = p + w;
            }
          }

          ctx.putImageData(img, 0, 0);
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const getHoverInput = () => {
    if (!rive) return undefined;
    const inputs = rive.stateMachineInputs(smNameRef.current);
    return (
      inputs?.find((i) => i.name === 'Hover boolean' && i.type === StateMachineInputType.Boolean) ??
      inputs?.find((i) => i.type === StateMachineInputType.Boolean)
    );
  };

  const getClickInput = () => {
    if (!rive) return undefined;
    const inputs = rive.stateMachineInputs(smNameRef.current);
    return (
      inputs?.find((i) => i.name === 'Click Trigger' && i.type === StateMachineInputType.Trigger) ??
      inputs?.find((i) => i.type === StateMachineInputType.Trigger)
    );
  };

  const setHover = (hovered: boolean) => {
    hoveredRef.current = hovered;
    const hoverInput = getHoverInput();
    if (hoverInput) hoverInput.value = hovered;
  };

  const triggerThemeReveal = async (next: Theme, x: number, y: number) => {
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
          duration: 420,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      );
    } catch {
      // Fallback already applied
    }
  };

  const handleToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next: Theme = isDark ? 'light' : 'dark';
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    // Ensure the cat reacts immediately even on touch/keyboard clicks without waiting for hover
    if (!hoveredRef.current) {
      const hoverInput = getHoverInput();
      if (hoverInput) hoverInput.value = true;
    }

    // Fire Seenu's `Click Trigger` and ignite the circular reveal at 240ms so the
    // wipe blooms out right as the cat's paw lifts onto the knob and finishes together (~660ms).
    const clickInput = getClickInput();
    clickInput?.fire();

    if (themeTimerRef.current !== null) window.clearTimeout(themeTimerRef.current);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      void triggerThemeReveal(next, x, y);
    } else {
      themeTimerRef.current = window.setTimeout(() => {
        themeTimerRef.current = null;
        void triggerThemeReveal(next, x, y);
      }, 240);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className="pressable relative inline-flex h-[38px] w-[72px] cursor-pointer items-center justify-center overflow-visible rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
    >
      {/* Unclipped transparent-keyed canvas lets cat ears and paw animation appear clearly above pill */}
      <canvas
        ref={displayCanvasRef}
        className="pointer-events-none absolute left-1/2 top-1/2 h-[162px] w-[162px] -translate-x-1/2 -translate-y-[47%] dark:[filter:brightness(1.28)_contrast(1.08)_drop-shadow(0_0_1.2px_rgba(255,255,255,0.92))_drop-shadow(0_0_5px_rgba(255,255,255,0.26))]"
      />
      {/* Invisible Rive source canvas */}
      <div
        ref={sourceWrapRef}
        className="pointer-events-none absolute left-1/2 top-1/2 h-[162px] w-[162px] -translate-x-1/2 -translate-y-1/2 opacity-0"
        aria-hidden="true"
      >
        <RiveComponent className="h-full w-full" />
      </div>
    </button>
  );
}
