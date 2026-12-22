import { Alignment, Fit, Layout, useRive } from '@rive-app/react-canvas';
import { useEffect, useRef } from 'react';
import type { Theme } from './ThemeToggle';

interface RiveCatProps {
  theme: Theme;
  src?: string;
  stateMachine?: string;
  className?: string;
}

/**
 * Interactive 60fps Rive cat mascot (Cat Following the Mouse).
 * Renders Rive off-layer so pointer tracking still runs natively, while a
 * lightweight display canvas keys out the built-in yellow artboard background
 * for a seamless look on both Light (#f7f7f4) and Dark (#09090b) themes.
 */
export function RiveCat({
  theme,
  src = '/cat.riv',
  stateMachine = 'State Machine 1',
  className = '',
}: RiveCatProps) {
  const sourceWrapRef = useRef<HTMLDivElement>(null);
  const displayCanvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef<Theme>(theme);
  themeRef.current = theme;

  const { rive, RiveComponent } = useRive({
    src,
    stateMachines: stateMachine,
    autoplay: true,
    layout: new Layout({
      fit: Fit.Contain,
      alignment: Alignment.BottomCenter,
    }),
  });

  useEffect(() => {
    if (!rive) return;
    const sm = rive.stateMachineNames.includes(stateMachine)
      ? stateMachine
      : rive.stateMachineNames[0];
    if (sm && !rive.isPlaying) {
      rive.play(sm);
    }
  }, [rive, stateMachine]);

  // Forward global window mouse movement into the Rive canvas so the cat's eyes & head
  // track your cursor accurately everywhere on the page (not just over its small box).
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      const srcCanvas = sourceWrapRef.current?.querySelector('canvas');
      if (!srcCanvas) return;
      const rect = srcCanvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const faceX = rect.left + rect.width * 0.5;
      const faceY = rect.top + rect.height * 0.48;
      const dx = e.clientX - faceX;
      const dy = e.clientY - faceY;

      // Smoothly saturate far viewport coordinates onto the Rive artboard box
      const normX = Math.tanh(dx / 240);
      const normY = Math.tanh(dy / 200);
      const mappedX = rect.left + rect.width * (0.5 + normX * 0.5);
      const mappedY = rect.top + rect.height * (0.48 + normY * 0.5);

      srcCanvas.dispatchEvent(
        new MouseEvent('mousemove', {
          clientX: mappedX,
          clientY: mappedY,
          bubbles: false,
          cancelable: false,
        }),
      );
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMouseMove);
  }, []);

  // Key out yellow/orange artboard pixels each frame and keep fur matched to theme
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
          const isDark = themeRef.current === 'dark';

          // Track yellow/orange background mask + fur mask for Dark Mode tinting
          const isBg = new Uint8Array(total);
          const isBright = new Uint8Array(total);

          for (let p = 0; p < total; p++) {
            const i = p * 4;
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const a = data[i + 3];
            if (a === 0) {
              isBg[p] = 1;
              continue;
            }

            // Warm yellow/orange background pixels have high min(R,G) - B
            const warmth = Math.min(r, g) - b;
            if (warmth > 48) {
              // Smooth anti-aliased alpha fade across border fringes
              const t = Math.min(1, Math.max(0, (warmth - 48) / 48));
              data[i + 3] = Math.round(a * (1 - t));
              if (t > 0.72) isBg[p] = 1;
            } else if (warmth > 20 && r + g + b < 240) {
              // Desaturate slight orange fringe pixels touching black fur
              const lum = Math.round(r * 0.299 + g * 0.587 + b * 0.114);
              data[i] = lum;
              data[i + 1] = lum;
              data[i + 2] = lum;
              const t = (warmth - 20) / 56;
              data[i + 3] = Math.round(a * (1 - t * 0.55));
            }

            if (data[i + 3] > 20 && r > 175 && g > 175 && b > 175) {
              isBright[p] = 1;
            }
          }

          // In Dark Mode, softly recolor only the outer fur silhouette to warm cream (#e4e4e7)
          // using a fast BFS that stops at bright white eyes so pupils remain dark & crisp.
          if (isDark) {
            const visited = new Uint8Array(total);
            const queue = new Int32Array(total);
            let head = 0;
            let tail = 0;

            // Seed from every dark pixel bordering transparent background
            for (let y = 0; y < h; y++) {
              const row = y * w;
              for (let x = 0; x < w; x++) {
                const p = row + x;
                if (isBg[p] || isBright[p]) continue;
                const a = data[p * 4 + 3];
                if (a < 24) continue;
                const touchesBg =
                  (x > 0 && isBg[p - 1]) ||
                  (x < w - 1 && isBg[p + 1]) ||
                  (y > 0 && isBg[p - w]) ||
                  (y < h - 1 && isBg[p + w]) ||
                  x === 0 ||
                  x === w - 1 ||
                  y === h - 1;
                if (touchesBg && !visited[p]) {
                  visited[p] = 1;
                  queue[tail++] = p;
                }
              }
            }

            while (head < tail) {
              const p = queue[head++];
              const i = p * 4;
              // Preserve subtle shading relative to fur darkness
              const lum = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
              const shade = Math.min(1, lum / 90);
              data[i] = Math.round(228 - shade * 28);
              data[i + 1] = Math.round(228 - shade * 28);
              data[i + 2] = Math.round(231 - shade * 24);

              const x = p % w;
              const y = (p - x) / w;
              if (x > 0) {
                const np = p - 1;
                if (!visited[np] && !isBg[np] && !isBright[np] && data[np * 4 + 3] >= 24) {
                  visited[np] = 1;
                  queue[tail++] = np;
                }
              }
              if (x < w - 1) {
                const np = p + 1;
                if (!visited[np] && !isBg[np] && !isBright[np] && data[np * 4 + 3] >= 24) {
                  visited[np] = 1;
                  queue[tail++] = np;
                }
              }
              if (y > 0) {
                const np = p - w;
                if (!visited[np] && !isBg[np] && !isBright[np] && data[np * 4 + 3] >= 24) {
                  visited[np] = 1;
                  queue[tail++] = np;
                }
              }
              if (y < h - 1) {
                const np = p + w;
                if (!visited[np] && !isBg[np] && !isBright[np] && data[np * 4 + 3] >= 24) {
                  visited[np] = 1;
                  queue[tail++] = np;
                }
              }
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

  return (
    <div
      className={`h-[100px] w-[124px] select-none ${className}`}
      aria-label="Interactive cat following the cursor"
    >
      {/* Transparent-keyed display canvas */}
      <canvas
        ref={displayCanvasRef}
        className="pointer-events-none block h-full w-full"
      />
      {/* Invisible Rive source canvas driven by global window mousemove forwarding */}
      <div
        ref={sourceWrapRef}
        className="pointer-events-none absolute inset-0 opacity-0"
        aria-hidden="true"
      >
        <RiveComponent className="h-full w-full" />
      </div>
    </div>
  );
}
