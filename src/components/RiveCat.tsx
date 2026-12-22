import { Alignment, Fit, Layout, useRive } from '@rive-app/react-canvas';
import { useEffect } from 'react';

interface RiveCatProps {
  src?: string;
  stateMachine?: string;
  className?: string;
}

/**
 * Interactive 60fps Rive cat mascot (e.g. Cat Following the Mouse).
 * Auto-starts the file's default state machine when `stateMachine` isn't specified
 * and stays cleanly framed on both Light and Dark themes.
 */
export function RiveCat({
  src = '/cat.riv',
  stateMachine = 'State Machine 1',
  className = '',
}: RiveCatProps) {
  const { rive, RiveComponent } = useRive({
    src,
    stateMachines: stateMachine,
    autoplay: true,
    layout: new Layout({
      fit: Fit.Cover,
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

  return (
    <div
      className={`h-[88px] w-[108px] overflow-hidden rounded-2xl border border-zinc-900/10 bg-[#f6ad1c] shadow-[0_8px_22px_-10px_rgba(0,0,0,0.22)] select-none dark:border-white/15 dark:shadow-[0_10px_26px_-10px_rgba(0,0,0,0.75)] ${className}`}
      aria-label="Interactive cat following the cursor"
    >
      <RiveComponent className="h-full w-full" />
    </div>
  );
}
