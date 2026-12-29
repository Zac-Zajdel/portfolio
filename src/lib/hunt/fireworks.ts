/** Tokyo Night's own colors. */
const colors = [
  '#7aa2f7',
  '#bb9af7',
  '#f7768e',
  '#e0af68',
  '#9ece6a',
  '#7dcfff',
];

const RISE_MS = 650;
const BURN_MS = 1700;
const GRAVITY = 55;
/** The rooftops, so rockets look like they come from the city. */
const GROUND = 330;

type Firework = {
  born: number;
  x: number;
  y: number;
  drift: number;
  color: string;
  sparks: { angle: number; speed: number; color: string }[];
};

const random = (low: number, high: number) =>
  low + Math.random() * (high - low);
const pick = <T>(from: readonly T[]) =>
  from[Math.floor(Math.random() * from.length)]!;

function makeSparks(color: string) {
  // Two rings read as a ball. The inner one gets its own color.
  const ring = (count: number, speed: number, shade: string) =>
    Array.from({ length: count }, (_, index) => ({
      angle: (index / count) * Math.PI * 2 + random(-0.05, 0.05),
      speed: speed * random(0.9, 1.08),
      color: shade,
    }));
  const size = random(0.85, 1.2);
  return [...ring(26, 78 * size, color), ...ring(14, 42 * size, pick(colors))];
}

/** Fireworks on a canvas that covers the 1600 by 420 drawing. */
export function lightFireworks(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d')!;
  let fireworks: Firework[] = [];
  let frame = 0;

  const drawRocket = ({ x, y, drift, color }: Firework, share: number) => {
    const at = (when: number) => {
      const risen = 1 - (1 - when) ** 2;
      return [x + drift * (1 - when), GROUND + (y - GROUND) * risen] as const;
    };
    context.strokeStyle = color;
    context.globalAlpha = 0.9;
    context.beginPath();
    context.moveTo(...at(Math.max(0, share - 0.12)));
    context.lineTo(...at(share));
    context.stroke();
  };

  const drawBurst = ({ x, y, sparks }: Firework, time: number) => {
    const seconds = time / 1000;
    const share = time / BURN_MS;
    const at = (angle: number, speed: number, when: number) => {
      // Sparks shoot out, then air slows them down and they fall.
      const reach = (speed * (1 - Math.exp(-2.6 * when))) / 1.15;
      return [
        x + Math.cos(angle) * reach,
        y + Math.sin(angle) * reach + GRAVITY * 0.45 * when ** 2,
      ] as const;
    };
    context.globalAlpha = Math.min(1, 1.6 * (1 - share));
    for (const { angle, speed, color } of sparks) {
      context.strokeStyle = color;
      context.beginPath();
      context.moveTo(...at(angle, speed, Math.max(0, seconds - 0.16)));
      context.lineTo(...at(angle, speed, seconds));
      context.stroke();
    }
  };

  const draw = (now: number) => {
    const scale = canvas.width / 1600;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.clearRect(0, 0, 1600, 420);
    context.lineWidth = 2.4;
    context.lineCap = 'round';
    fireworks = fireworks.filter(({ born }) => now - born < RISE_MS + BURN_MS);
    for (const firework of fireworks) {
      const time = now - firework.born;
      if (time < 0) continue;
      if (time < RISE_MS) drawRocket(firework, time / RISE_MS);
      else drawBurst(firework, time - RISE_MS);
    }
    frame = fireworks.length > 0 ? requestAnimationFrame(draw) : 0;
  };

  return {
    launch(x: number, y: number, delay = 0) {
      const { width } = canvas.getBoundingClientRect();
      const pixels = Math.round(width * Math.min(2, devicePixelRatio));
      if (canvas.width !== pixels) {
        canvas.width = pixels;
        canvas.height = Math.round((pixels * 420) / 1600);
      }
      const color = pick(colors);
      fireworks.push({
        born: performance.now() + delay,
        x,
        y,
        drift: random(-30, 30),
        color,
        sparks: makeSparks(color),
      });
      frame ||= requestAnimationFrame(draw);
    },
    stop: () => cancelAnimationFrame(frame),
  };
}
