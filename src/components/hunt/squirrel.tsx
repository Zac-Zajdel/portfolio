import { useEffect, useRef } from 'react';
import { prefersStill } from '@/lib/hunt/paths';

type Spot = { x: number; tip: number; base: number };

const FALL_MS = 420;
const STARE_MS = 800;
const CLIMB_MS = 380;
/** In the drawing's units per second. */
const SPEED = 430;

type SquirrelProps = {
  from: Spot;
  /** The tree it runs to, or nothing to run out of the drawing. */
  to: Spot | null;
  delay: number;
  onSettle: () => void;
};

/** It falls out of a tree, looks at you, and runs for it. */
export function Squirrel({ from, to, delay, onSettle }: SquirrelProps) {
  const body = useRef<SVGGElement>(null);
  const eye = useRef<SVGCircleElement>(null);
  const settled = useRef(onSettle);

  useEffect(() => {
    settled.current = onSettle;
  }, [onSettle]);

  useEffect(() => {
    if (prefersStill()) {
      const timer = setTimeout(() => settled.current(), STARE_MS);
      return () => clearTimeout(timer);
    }

    const goal = to?.x ?? (from.x < 800 ? -80 : 1680);
    const side = goal < from.x ? 1 : -1;
    const runs = (Math.abs(goal - from.x) / SPEED) * 1000;
    const nest = from.tip + (from.base - from.tip) * 0.45;
    let start = 0;
    let frame = 0;

    const place = (x: number, y: number, turn = 0) => {
      body.current?.setAttribute('display', 'inline');
      body.current?.setAttribute(
        'transform',
        `translate(${x} ${y}) scale(${side} 1) rotate(${turn})`,
      );
    };

    const step = (now: number) => {
      start ||= now;
      let time = now - start - delay;
      frame = requestAnimationFrame(step);
      if (time < 0) return;

      if (time < FALL_MS) {
        const share = (time / FALL_MS) ** 2;
        return place(
          from.x,
          nest + (from.base - nest) * share,
          50 * (1 - share),
        );
      }
      time -= FALL_MS;
      if (time < STARE_MS) {
        const hop = time < 160 ? 9 * Math.sin((Math.PI * time) / 160) : 0;
        // It blinks once.
        const isBlinking = time > 480 && time < 580;
        eye.current?.setAttribute('r', isBlinking ? '1' : '4');
        return place(from.x, from.base - hop);
      }
      time -= STARE_MS;
      eye.current?.setAttribute('r', '2.6');
      if (time < runs) {
        const share = time / runs;
        const ground =
          from.base + ((to?.base ?? from.base) - from.base) * share;
        const stride = (time / 210) * Math.PI;
        return place(
          from.x + (goal - from.x) * share,
          ground - 15 * Math.abs(Math.sin(stride)),
          12 * Math.sin(stride * 2),
        );
      }
      time -= runs;
      if (to && time < CLIMB_MS) {
        const share = time / CLIMB_MS;
        body.current?.setAttribute('opacity', `${1 - share ** 3}`);
        return place(to.x, to.base - (to.base - to.tip) * 0.5 * share, 70);
      }
      cancelAnimationFrame(frame);
      settled.current();
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [from, to, delay]);

  return (
    <g
      ref={body}
      display="none"
    >
      <path d="M12 -4C34 -2 48 -22 42 -44C37 -62 13 -62 13 -45C13 -36 25 -37 24 -28C23 -19 14 -18 8 -16Z" />
      <path d="M-13 0C-20 -14 -8 -32 5 -30C20 -26 21 -5 15 0Z" />
      <path d="M-16 -43L-9 -57L-3 -41Z" />
      <path d="M-31 -31C-32 -43 -20 -48 -11 -45C-1 -41 -1 -28 -9 -23C-17 -18 -28 -21 -31 -31Z" />
      <path
        d="M-9 -15L-20 -11M-13 0H-18"
        fill="none"
      />
      <circle
        ref={eye}
        cx="-19"
        cy="-34"
        r="4"
        className="fill-accent stroke-none"
      />
    </g>
  );
}
