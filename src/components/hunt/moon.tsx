import { type CSSProperties, useEffect, useRef, useState } from 'react';
import drawing from '@/assets/scenes/rose-pine-moon.svg?raw';
import sky from '@/assets/scenes/rose-pine.svg?raw';
import { Hotspot, Stage } from '@/components/hunt/stage';
import { linesIn, pathsIn } from '@/lib/hunt/paths';
import { prefersStill } from '@/lib/motion';

const [halo, disc, craters, reflection] = pathsIn(drawing);
const center = { x: 800, y: 112, radius: 62 };

// The stars are small crosses in the sky. The ones behind trees stay as they are.
const stars = linesIn(pathsIn(sky)[0]!)
  .filter(({ x1, x2, y1 }) => y1 < 60 || (Math.min(x1, x2) > 330 && x2 < 1270))
  .map(({ x1, y1, x2, y2 }) => `M${x1} ${y1}L${x2} ${y2}`)
  .join('');

/** How much of the moon is lit in each phase. */
const phases = [
  { name: 'full', lit: 1 },
  { name: 'a half moon', lit: 0.5 },
  { name: 'a crescent', lit: 0.16 },
  { name: 'dark', lit: 0 },
] as const;
const CHANGE_MS = 1100;

/** The lit part: one edge of the disc, and the shadow's curved edge. */
function litShape(lit: number, side: 1 | -1) {
  const { x, y, radius } = center;
  const curve = radius * Math.abs(2 * lit - 1);
  const isWide = lit > 0.5;
  const outer = side === 1 ? 1 : 0;
  const inner = isWide ? outer : 1 - outer;
  return `M${x} ${y - radius}A${radius} ${radius} 0 0 ${outer} ${x} ${y + radius}A${curve} ${radius} 0 0 ${inner} ${x} ${y - radius}Z`;
}

/** A moon over a lake. Each click moves it to its next phase. */
export default function Moon() {
  const [phase, setPhase] = useState(0);
  const [lit, setLit] = useState(1);
  const current = useRef(1);

  useEffect(() => {
    const goal = phases[phase]!.lit;
    const from = current.current;
    if (from === goal) return;
    const duration = prefersStill() ? 0 : CHANGE_MS;
    let start = 0;
    let frame = requestAnimationFrame(function step(now) {
      start ||= now;
      const share = duration ? Math.min(1, (now - start) / duration) : 1;
      const eased = share * share * (3 - 2 * share);
      current.current = from + (goal - from) * eased;
      setLit(current.current);
      if (share < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  // It shrinks toward the left, and comes back from the right.
  const shape = litShape(lit, phase === 0 && lit < 1 ? 1 : -1);

  return (
    <div
      className="contents"
      // The moon below replaces the moon in the drawing.
      style={{ '--scene-front': 'none' } as CSSProperties}
    >
      <Stage
        art={
          <>
            <path
              d={stars}
              fill="none"
              strokeWidth="2.5"
              opacity={1 - lit}
            />
            <path
              d={halo}
              fill="none"
              strokeOpacity={0.5 * lit}
              strokeWidth="1.5"
            />
            <path
              d={disc}
              strokeOpacity="0.3"
              strokeWidth="1.5"
            />
            <clipPath id="lit-moon">
              <path d={shape} />
            </clipPath>
            {lit > 0 && (
              <>
                <path
                  d={shape}
                  fill="#40303c"
                />
                <path
                  d={craters}
                  fill="none"
                  strokeOpacity="0.5"
                  strokeWidth="1.5"
                  clipPath="url(#lit-moon)"
                />
              </>
            )}
            <path
              d={reflection}
              fill="none"
              opacity={Math.min(1, lit * 2)}
              transform={`translate(${center.x} 0) scale(${0.15 + 0.85 * lit} 1) translate(${-center.x} 0)`}
            />
          </>
        }
      >
        <Hotspot
          label="Change the phase of the moon"
          box={[716, 28, 168, 168]}
          className="rounded-full"
          onClick={() => setPhase((phase + 1) % phases.length)}
        />
      </Stage>
      <p
        role="status"
        className="sr-only"
      >
        {`The moon is ${phases[phase]!.name}.`}
      </p>
    </div>
  );
}
