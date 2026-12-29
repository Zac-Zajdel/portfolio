import drawing from '@/assets/scenes/nord-aurora.svg?raw';
import { linesIn, pathsIn } from '@/lib/hunt/paths';

const [upperRays, upperEdge, lowerRays, lowerEdge] = pathsIn(drawing);

const pointsIn = (edge: string) =>
  edge
    .slice(1)
    .split('L')
    .map((point) => point.split(' ').map(Number) as [number, number]);

/** Two bands of light, each with rays standing on a wavy edge. */
export const bands = [
  { rays: upperRays!, edge: upperEdge! },
  { rays: lowerRays!, edge: lowerEdge! },
];
const shapes = bands.map(({ rays, edge }) => ({
  rays: linesIn(rays),
  edge: pointsIn(edge),
}));

/** How bright each of the overlays is, from dim to bright. */
export const levels = [0.5, 0.8, 1];

const REACH = 130;
const WAVE = { speed: 560, width: 100 };

type Elements = {
  rays: SVGPathElement[];
  edges: SVGPathElement[];
  /** The bright overlays, one for each level in each band. */
  glows: SVGPathElement[];
};

const hump = (distance: number, width: number) =>
  Math.exp(-((distance / width) ** 2));

/** Northern lights that gather around a hand and ripple when they're tapped. */
export function lightSky(elements: Elements) {
  let hand: number | null = null;
  let handX = 0;
  let strength = 0;
  let energy = 0;
  let waves: { x: number; age: number }[] = [];
  let clock = 0;
  let last = 0;
  let frame = 0;

  /** How lit up the sky is at a point, from 0 to about 1. */
  const glowAt = (x: number) => {
    let glow = strength * hump(x - handX, REACH);
    for (const wave of waves) {
      const reach = wave.age * WAVE.speed;
      const fade = Math.max(0, 1 - wave.age / 3);
      glow += fade * hump(Math.abs(x - wave.x) - reach, WAVE.width);
    }
    return Math.min(1.15, glow);
  };

  const draw = () => {
    for (const [band, { rays, edge }] of shapes.entries()) {
      const side = band === 0 ? 1 : -1;
      const sway = (x: number) =>
        energy * 6 * Math.sin(x / 95 + clock * 2.1 * side + band * 2);
      const lift = (x: number) => sway(x) - 11 * glowAt(x);

      const glows = levels.map(() => '');
      let faint = '';
      for (const { x1, y1, x2, y2 } of rays) {
        const glow = glowAt(x1);
        const y = y1 + lift(x1);
        const height = (y2 - y1) * (1 + 0.35 * glow) - 14 * glow;
        const lean = x2 - x1 + energy * 5 * Math.sin(x1 / 60 + clock * 3);
        const ray = `M${x1} ${y.toFixed(1)}L${(x1 + lean).toFixed(1)} ${(y + height).toFixed(1)}`;
        faint += ray;
        const level = Math.min(levels.length, Math.floor(glow * 4)) - 1;
        if (level >= 0) glows[level] += ray;
      }

      elements.rays[band]?.setAttribute('d', faint);
      elements.edges[band]?.setAttribute(
        'd',
        `M${edge.map(([x, y]) => `${x} ${(y + lift(x)).toFixed(1)}`).join('L')}`,
      );
      for (const [level, glow] of glows.entries()) {
        elements.glows[band * levels.length + level]?.setAttribute('d', glow);
      }
    }
  };

  const step = (now: number) => {
    const elapsed = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += elapsed;
    const ease = 1 - Math.exp(-elapsed * 7);
    if (hand !== null) handX += (hand - handX) * ease;
    strength += ((hand === null ? 0 : 1) - strength) * ease;
    waves = waves
      .map((wave) => ({ ...wave, age: wave.age + elapsed }))
      .filter(({ age }) => age < 3);
    // The sway comes up quickly and takes a few seconds to die down.
    const isBusy = hand !== null || waves.length > 0;
    energy +=
      ((isBusy ? 1 : 0) - energy) *
      (1 - Math.exp(-elapsed * (isBusy ? 3 : 1.1)));

    const isMoving = isBusy || energy > 0.01 || strength > 0.01;
    if (!isMoving) {
      energy = 0;
      strength = 0;
    }
    draw();
    frame = isMoving ? requestAnimationFrame(step) : 0;
  };

  const wake = () => {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };

  return {
    /** Gathers the light around a point, or lets it go. */
    reach(x: number | null) {
      if (x !== null && strength < 0.05) handX = x;
      hand = x;
      wake();
    },
    /** Sends a bright wave out both ways. */
    ripple(x: number) {
      waves.push({ x, age: 0 });
      wake();
    },
    stop: () => cancelAnimationFrame(frame),
  };
}
