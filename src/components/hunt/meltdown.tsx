import { useEffect, useRef } from 'react';
import { melt } from '@/lib/hunt/meltdown';

type MeltdownProps = {
  /** What's on the screen when it starts. */
  lines: string[];
  onEnd: () => void;
};

/** Covers the terminal while it falls apart. */
export function Meltdown({ lines, onEnd }: MeltdownProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef({ lines, onEnd });

  useEffect(() => {
    scene.current.onEnd = onEnd;
  }, [onEnd]);

  useEffect(
    () =>
      melt(canvas.current!, {
        lines: scene.current.lines,
        onEnd: () => scene.current.onEnd(),
      }),
    [],
  );

  return (
    // Clicks go through it, so the terminal keeps its focus and can be closed.
    <canvas
      ref={canvas}
      aria-hidden
      className="pointer-events-none absolute inset-0 z-2 size-full"
    />
  );
}
