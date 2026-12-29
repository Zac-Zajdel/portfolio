import drawing from '@/assets/scenes/touch-grass-lawn.svg?raw';
import { pathsIn } from '@/lib/hunt/paths';

type Plant = {
  /** Where it's rooted, in the drawing's units. */
  x: number;
  y: number;
  /** How far its tip has been pushed sideways, and how fast it's moving. */
  lean: number;
  speed: number;
};
type Blade = Plant & { bend: [number, number]; tip: [number, number] };

const paths = pathsIn(drawing);

/** The ground, the rows of grass from back to front, and the flowers. */
export const ground = paths[0]!;
export const rows = paths.filter((d) => d.includes('q'));
export const flowers = paths.flatMap((stem, index) => {
  const root = /^M([\d.]+) ([\d.]+)V/.exec(stem);
  if (!root) return [];
  return {
    x: Number(root[1]),
    y: Number(root[2]),
    stem,
    head: paths[index + 1]!,
  };
});

const NUMBER = /-?[\d.]+/g;

function parseBlades(row: string): Blade[] {
  return row
    .split('M')
    .slice(1)
    .map((blade) => {
      const [x, y, bendX, bendY, tipX, tipY] = Array.from(
        blade.matchAll(NUMBER),
        Number,
      );
      return {
        x: x!,
        y: y!,
        bend: [bendX!, bendY!],
        tip: [tipX!, tipY!],
        lean: 0,
        speed: 0,
      };
    });
}

/** A blade keeps its length, so the further it leans the lower its tip gets. */
function drawBlade({ x, y, bend, tip, lean }: Blade) {
  const length = Math.hypot(...tip);
  const limit = length * 0.96;
  const tipX = Math.max(-limit, Math.min(limit, tip[0] + lean));
  const tipY = -Math.sqrt(length ** 2 - tipX ** 2);
  const bendY = (bend[1] * (1 + tipY / tip[1])) / 2;
  return `M${x} ${y}q${(bend[0] + lean / 4).toFixed(1)} ${bendY.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)}`;
}

/** How far from a hand the grass moves, and how far it's pushed. */
const REACH = 52;
const PUSH = 30;
const BREEZE = { push: 13, speed: 900 };

type Options = {
  rows: SVGPathElement[];
  flowers: SVGGElement[];
  /** Runs while a hand is on the grass, with the seconds since the last call. */
  onTouch: (seconds: number) => void;
  /** For people who ask for less motion: no breeze and no wobble. */
  isStill: boolean;
};

/** Grass that bends away from a hand and springs back. */
export function growLawn({ onTouch, isStill, ...elements }: Options) {
  const blades = rows.map(parseBlades);
  const heads = flowers.map(({ x, y }) => ({ x, y, lean: 0, speed: 0 }));
  const plants: Plant[] = [...blades.flat(), ...heads];
  let hand: number | null = null;
  let breeze: number | null = null;
  let frame = 0;
  let last = 0;

  const pushOn = ({ x }: Plant) => {
    let push = 0;
    if (hand !== null) {
      const away = x - hand;
      const strength = Math.max(0, 1 - Math.abs(away) / REACH);
      push += (away < 0 ? -1 : 1) * strength * PUSH;
    }
    if (breeze !== null) {
      push += Math.max(0, 1 - Math.abs(x - breeze) / 160) * BREEZE.push;
    }
    return push;
  };

  const step = (now: number) => {
    const elapsed = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (hand !== null) onTouch(elapsed);
    if (breeze !== null) {
      breeze += BREEZE.speed * elapsed;
      if (breeze > 1800) breeze = null;
    }

    // Short, even steps keep the springs steady when frames are slow.
    const steps = Math.ceil(elapsed / 0.017);
    const time = elapsed / Math.max(1, steps);
    let isMoving = hand !== null || breeze !== null;
    for (const plant of plants) {
      const push = pushOn(plant);
      for (let i = 0; i < steps; i++) {
        const pull =
          190 * (push - plant.lean) - (isStill ? 28 : 11) * plant.speed;
        plant.speed += pull * time;
        plant.lean += plant.speed * time;
      }
      if (Math.abs(plant.lean) > 0.05 || Math.abs(plant.speed) > 0.5) {
        isMoving = true;
      }
    }

    for (const [index, row] of blades.entries()) {
      elements.rows[index]?.setAttribute('d', row.map(drawBlade).join(''));
    }
    for (const [index, { x, y, lean }] of heads.entries()) {
      elements.flowers[index]?.setAttribute(
        'transform',
        `rotate(${(lean * 1.4).toFixed(1)} ${x} ${y})`,
      );
    }
    frame = isMoving ? requestAnimationFrame(step) : 0;
  };

  const wake = () => {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };

  return {
    /** Puts a hand on the grass, or takes it off. */
    touch(x: number | null) {
      hand = x;
      wake();
    },
    /** A breeze that crosses from left to right. */
    blow() {
      if (isStill) return;
      breeze = -160;
      wake();
    },
    stop: () => cancelAnimationFrame(frame),
  };
}
