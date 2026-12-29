import { useEffect, useRef } from 'react';
import sitting from '@/assets/scenes/catppuccin-latte-cat.svg?no-inline';
import { prefersStill } from '@/lib/motion';

/** Where the cat sits, and how far it runs to be out of the drawing. */
const home = { x: 575, y: 384 };
const AWAY = -760;

/** In the drawing's units per second. It leaves faster than it comes back. */
const RUN = 820;
const TROT = 330;
const JUMP_MS = 320;
/** How long it waits to be sure the light is really off. */
const WAIT_MS = 700;

// Legs stretched out, then tucked in.
const strides = [
  'M-36 -30L-60 -7M-26 -28L-46 -5M44 -30L68 -7M50 -32L80 -11',
  'M-36 -30L-20 -5M-26 -28L-8 -7M44 -30L26 -5M38 -28L14 -7',
] as const;

/** The cat. It runs from the light, and comes back once it's off. */
export function Cat({ isScared }: { isScared: boolean }) {
  const seated = useRef<SVGGElement>(null);
  const running = useRef<SVGGElement>(null);
  const legs = useRef<(SVGPathElement | null)[]>([]);
  /** How far from home it is. Zero is home. */
  const distance = useRef(0);

  useEffect(() => {
    const show = (isSeated: boolean, isRunning: boolean) => {
      seated.current?.setAttribute('display', isSeated ? 'inline' : 'none');
      running.current?.setAttribute('display', isRunning ? 'inline' : 'none');
    };
    const goal = isScared ? AWAY : 0;
    if (distance.current === goal) return;

    if (prefersStill()) {
      distance.current = goal;
      show(!isScared, false);
      return;
    }

    const isHome = distance.current === 0;
    const isAway = distance.current === AWAY;
    let start = 0;
    let last = 0;
    let frame = 0;

    const step = (now: number) => {
      start ||= now;
      const elapsed = last ? Math.min(0.05, (now - last) / 1000) : 0;
      const time = now - start;
      last = now;
      frame = requestAnimationFrame(step);

      if (isScared && isHome && time < JUMP_MS) {
        const height = 30 * Math.sin((Math.PI * time) / JUMP_MS);
        seated.current?.setAttribute('transform', `translate(0 ${-height})`);
        return;
      }
      if (!isScared && isAway && time < WAIT_MS) return;

      distance.current = isScared
        ? Math.max(AWAY, distance.current - RUN * elapsed)
        : Math.min(0, distance.current + TROT * elapsed);
      if (distance.current === goal) {
        cancelAnimationFrame(frame);
        seated.current?.removeAttribute('transform');
        show(!isScared, false);
        return;
      }

      const stride = time / (isScared ? 95 : 170);
      const bounce =
        (isScared ? 9 : 4) * Math.abs(Math.sin(stride * Math.PI * 0.5));
      for (const leg of legs.current) {
        leg?.setAttribute('d', strides[Math.floor(stride) % 2]!);
      }
      show(false, true);
      running.current?.setAttribute(
        'transform',
        `translate(${home.x + distance.current} ${home.y - bounce}) scale(${isScared ? 1 : -1} 1)`,
      );
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [isScared]);

  return (
    <>
      <g ref={seated}>
        <image
          href={sitting}
          width="1600"
          height="420"
        />
      </g>
      <g
        ref={running}
        display="none"
      >
        <path d="M50 -52C76 -58 84 -90 104 -88C113 -86 110 -77 102 -76C92 -72 84 -42 54 -38Z" />
        {/* A thick line with a thinner one inside it makes an outlined leg. */}
        {['stroke-accent stroke-[13]', 'stroke-bg stroke-[9]'].map(
          (line, index) => (
            <path
              key={line}
              ref={(element) => {
                legs.current[index] = element;
              }}
              d={strides[0]}
              fill="none"
              className={line}
            />
          ),
        )}
        <path d="M-46 -52C-28 -66 30 -66 54 -56C68 -48 66 -28 52 -24H-36C-54 -26 -56 -44 -46 -52Z" />
        <path d="M-84 -56L-87 -92L-71 -79Q-60 -83 -49 -79L-33 -92L-36 -56C-38 -38 -82 -38 -84 -56Z" />
        <path
          d="M-65 -52l4 3l4 -3"
          fill="none"
        />
        <circle
          cx="-71"
          cy="-62"
          r="3"
          className="fill-accent"
        />
        <circle
          cx="-51"
          cy="-62"
          r="3"
          className="fill-accent"
        />
      </g>
    </>
  );
}
