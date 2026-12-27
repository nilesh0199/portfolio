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

          // Track yellow/orange background pixels smoothly so edges stay razor-clean
          for (let p = 0; p < total; p++) {
            const i = p * 4;
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const a = data[i + 3];
            if (a === 0) continue;

            // Warm yellow/orange background pixels have high min(R,G) - B
            const warmth = Math.min(r, g) - b;
            let newAlpha = a;
            if (warmth > 36) {
              const t = Math.min(1, Math.max(0, (warmth - 36) / 46));
              newAlpha = Math.round(a * (1 - t));
            }
            if (newAlpha === 0) {
              data[i + 3] = 0;
              continue;
            }

            // Convert edge warmth cleanly to neutral luminance first so zero orange fringe survives
            const lum = r * 0.299 + g * 0.587 + b * 0.114;

            if (isDark) {
              // Preserve the original cute black-cat polarity in Dark mode (no creepy negative eyes!):
              // keep plush charcoal fur (#202026) with bright white eye sclera (#f4f4f5) and crisp dark
              // tracking pupils, matching Light mode and the 3 SVG cats. Neutralize warm yellow edges
              // down to charcoal so zero halo survives.
              const effectiveLum = warmth > 12 ? Math.min(lum, 24) : lum;
              const t = Math.max(0, Math.min(1, effectiveLum / 255));
              data[i] = Math.round(32 + t * 212);
              data[i + 1] = Math.round(32 + t * 212);
              data[i + 2] = Math.round(38 + t * 207);
            } else if (warmth > 16 && lum < 120) {
              const n = Math.round(lum);
              data[i] = n;
              data[i + 1] = n;
              data[i + 2] = n;
            }

            data[i + 3] = newAlpha;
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
      className={`h-[82px] w-[102px] select-none sm:h-[100px] sm:w-[124px] ${className}`}
      aria-label="Interactive cat following the cursor"
    >
      {/* Transparent-keyed display canvas */}
      <canvas
        ref={displayCanvasRef}
        className="pointer-events-none block h-full w-full dark:[filter:drop-shadow(0_0_0.9px_rgba(228,228,231,0.72))_drop-shadow(0_0_7px_rgba(228,228,231,0.1))]"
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
