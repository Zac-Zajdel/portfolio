import { useEffect, useRef } from 'react';
import laptop from '@/assets/scenes/touch-grass-laptop.svg?no-inline';
import { prefersStill } from '@/lib/motion';

type Point = readonly [number, number];
type Curve = readonly [Point, Point, Point, Point];

/** Where the bird's feet meet the top of the laptop. */
const grab = [894, 262] as const;
const arrive: Curve = [[1700, 40], [1330, 30], [1080, 110], grab];
const leave: Curve = [grab, [740, 330], [560, 70], [-160, 50]];
const ARRIVE_MS = 1200;
const LEAVE_MS = 1700;

/** The point a share of the way along a curve. */
function along([a, b, c, d]: Curve, share: number): Point {
  const rest = 1 - share;
  const at = (axis: 0 | 1) =>
    rest ** 3 * a[axis] +
    3 * rest ** 2 * share * b[axis] +
    3 * rest * share ** 2 * c[axis] +
    share ** 3 * d[axis];
  return [at(0), at(1)];
}

type LaptopThiefProps = {
  isTaken: boolean;
  /** Runs once the bird has the laptop. */
  onGrab: () => void;
};

/** The laptop on the bench, and the bird that flies off with it. */
export function LaptopThief({ isTaken, onGrab }: LaptopThiefProps) {
  const bird = useRef<SVGGElement>(null);
  const wing = useRef<SVGPathElement>(null);
  const stolen = useRef<SVGGElement>(null);
  const grabbed = useRef(onGrab);

  useEffect(() => {
    grabbed.current = onGrab;
  }, [onGrab]);

  useEffect(() => {
    if (!isTaken) return;
    if (prefersStill()) {
      stolen.current?.setAttribute('display', 'none');
      grabbed.current();
      return;
    }

    let start = 0;
    let hasLaptop = false;
    let frame = 0;
    const step = (now: number) => {
      start ||= now;
      const time = now - start;
      if (time >= ARRIVE_MS + LEAVE_MS) {
        bird.current?.setAttribute('display', 'none');
        stolen.current?.setAttribute('display', 'none');
        return;
      }

      const isLeaving = time >= ARRIVE_MS;
      // It slows down for the laptop, then speeds back up.
      const share = isLeaving
        ? ((time - ARRIVE_MS) / LEAVE_MS) ** 1.6
        : 1 - (1 - time / ARRIVE_MS) ** 1.6;
      const [x, y] = along(isLeaving ? leave : arrive, share);
      const flap = Math.cos(time / (isLeaving ? 45 : 70));

      bird.current?.setAttribute('display', 'inline');
      bird.current?.setAttribute('transform', `translate(${x} ${y})`);
      wing.current?.setAttribute(
        'transform',
        `translate(0 -24) scale(1 ${flap}) translate(0 24)`,
      );
      if (isLeaving) {
        const swing = 7 * Math.sin(time / 130);
        stolen.current?.setAttribute(
          'transform',
          `translate(${x - grab[0]} ${y - grab[1]}) rotate(${swing} ${grab.join(' ')})`,
        );
        if (!hasLaptop) grabbed.current();
        hasLaptop = true;
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [isTaken]);

  return (
    <>
      <g ref={stolen}>
        <image
          href={laptop}
          width="1600"
          height="420"
        />
      </g>
      <g
        ref={bird}
        display="none"
      >
        <path
          d="M-5 -6V3M7 -6V3"
          fill="none"
        />
        <path d="M-31 -24C-26 -40 2 -39 20 -27L46 -35L40 -22L48 -14L24 -13C8 0 -24 -2 -31 -24Z" />
        <path
          d="M-31 -27L-46 -21L-30 -18Z"
          className="fill-accent-2"
        />
        <circle
          cx="-20"
          cy="-26"
          r="2"
          className="fill-accent"
        />
        <path
          ref={wing}
          d="M-12 -24C-6 -56 20 -68 38 -64C30 -48 24 -34 14 -22Z"
        />
      </g>
    </>
  );
}
