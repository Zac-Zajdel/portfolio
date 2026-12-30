import { pick } from '@/lib/random';

const BOMB = ':(){ :|:& };:';
const errors = [
  'bash: fork: retry: Resource temporarily unavailable',
  'bash: fork: Cannot allocate memory',
];

/** When each part starts, in milliseconds. */
const CRUMBLE = 2600;
const EXPLODE = 4300;
const END = 6500;

/** The flood doubles this often, the way the real thing does. */
const DOUBLES_EVERY = 230;
/** Enough to fill a screen without slowing it down. */
const MOST_LETTERS = 6000;
const GRAVITY = 1500;
const SHOCKWAVE = 2600;

type Letter = {
  text: string;
  color: string;
  x: number;
  y: number;
  speedX: number;
  speedY: number;
  turn: number;
  spin: number;
  /** When it comes loose, and where it lands. */
  falls: number;
  floor: number;
  isBlown: boolean;
};

/** A line of what a real terminal prints while it runs out of room. */
function floodLine(count: number, columns: number) {
  if (Math.random() < 0.25) return pick(errors);
  if (Math.random() < 0.3) return `[${count}] ${1000 + count * 7}`;
  // Early lines are short. Later ones run off the edge.
  const copies = Math.min(Math.ceil(columns / BOMB.length), 1 + count / 6);
  return Array.from({ length: copies }, () => BOMB).join(' ');
}

/** How far everything shakes, in pixels. */
const shakeAt = (time: number) => {
  if (time < CRUMBLE) return 5 * (time / CRUMBLE) ** 3;
  if (time < EXPLODE) return 5;
  return 26 * Math.max(0, 1 - (time - EXPLODE) / 900) ** 2;
};

/**
 * What a fork bomb would look like if this were a real computer: it fills the
 * screen, everything crumbles, and it blows up. None of it does anything.
 */
export function melt(
  canvas: HTMLCanvasElement,
  { lines, onEnd }: { lines: string[]; onEnd: () => void },
) {
  const context = canvas.getContext('2d')!;
  const styles = getComputedStyle(canvas);
  const [background, bright, dim, hot] = [
    '--bg',
    '--accent',
    '--muted',
    '--accent-2',
  ].map((name) => styles.getPropertyValue(name)) as [
    string,
    string,
    string,
    string,
  ];
  const { clientWidth: width, clientHeight: height } = canvas;
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = width * scale;
  canvas.height = height * scale;

  // Letters are about 0.6 as wide as they are tall, and lines 1.5 apart.
  const size = Math.max(16, Math.sqrt((width * height) / (MOST_LETTERS * 0.9)));
  const font = `${size}px ${styles.fontFamily}`;
  context.font = font;
  const cell = { width: context.measureText('m').width, height: size * 1.5 };
  const columns = Math.ceil(width / cell.width);
  const rows = Math.ceil(height / cell.height);

  const screen = lines
    .flatMap((line) => line.match(new RegExp(`.{1,${columns}}`, 'gu')) ?? [''])
    .slice(-rows);
  let printed = 0;
  let letters: Letter[] = [];
  let frame = 0;
  let start = 0;
  let last = 0;

  const flood = (time: number) => {
    const goal = Math.min(4000, 2 ** (time / DOUBLES_EVERY));
    // Only the newest screenful is ever visible.
    printed = Math.max(printed, Math.floor(goal) - rows);
    while (printed < goal) screen.push(floodLine(++printed, columns));
    screen.splice(0, screen.length - rows);
  };

  const colorOf = (line: string) =>
    line.startsWith('bash') ? hot : line.startsWith('[') ? dim : bright;

  const breakApart = () => {
    letters = screen.flatMap((line, row) =>
      Array.from(line.slice(0, columns), (text, column) => {
        const y = row * cell.height;
        // The bottom goes first, and some of it hangs on.
        const wait = (1 - y / height) * 800 + Math.random() * 700;
        return {
          text,
          color: colorOf(line),
          x: column * cell.width,
          y,
          speedX: (Math.random() - 0.5) * 50,
          speedY: 0,
          turn: 0,
          spin: (Math.random() - 0.5) * 7,
          falls: Math.random() < 0.6 ? CRUMBLE + wait : Infinity,
          floor: height - size * (1 + Math.random() * 2.5),
          isBlown: false,
        };
      }).filter(({ text }) => text !== ' '),
    );
  };

  const move = (letter: Letter, time: number, seconds: number) => {
    const acrossX = letter.x - width / 2;
    const acrossY = letter.y - height * 0.6;
    const far = Math.hypot(acrossX, acrossY) || 1;
    if (!letter.isBlown && time > EXPLODE + (far / SHOCKWAVE) * 1000) {
      const force = 500 + Math.random() * 1100;
      letter.isBlown = true;
      letter.speedX = (acrossX / far) * force;
      letter.speedY = (acrossY / far) * force - 350;
      letter.spin *= 3;
    }
    if (!letter.isBlown && time < letter.falls) return;

    letter.speedY += GRAVITY * seconds;
    letter.x += letter.speedX * seconds;
    letter.y += letter.speedY * seconds;
    letter.turn += letter.spin * seconds;
    if (!letter.isBlown && letter.y >= letter.floor) {
      letter.y = letter.floor;
      letter.speedX = 0;
      letter.speedY = 0;
      letter.spin = 0;
    }
  };

  const drawBlast = (time: number) => {
    const since = time - EXPLODE;
    if (since < 0 || since > 1100) return;
    const share = since / 1100;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    // One soft glow that only fades. Fast flashes can cause seizures.
    context.globalAlpha = 0.35 * (1 - share) ** 2;
    context.fillStyle = hot;
    context.fillRect(0, 0, width, height);
    context.strokeStyle = bright;
    for (const [delay, thickness] of [
      [0, 6],
      [90, 2],
    ] as const) {
      const radius = Math.max(0, ((since - delay) / 1000) * SHOCKWAVE);
      context.globalAlpha = 0.8 * (1 - share);
      context.lineWidth = thickness;
      context.beginPath();
      context.arc(width / 2, height * 0.6, radius, 0, Math.PI * 2);
      context.stroke();
    }
    context.globalAlpha = 1;
  };

  const draw = (now: number) => {
    start ||= now;
    last ||= now;
    const time = now - start;
    const seconds = Math.min(50, now - last) / 1000;
    last = now;
    if (time >= END) return onEnd();

    const shake = shakeAt(time);
    const left = scale * shake * Math.sin(time / 17);
    const top = scale * shake * Math.sin(time / 23 + 1);
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = background;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.font = font;
    context.textBaseline = 'top';

    if (time < CRUMBLE) {
      flood(time);
      context.setTransform(scale, 0, 0, scale, left, top);
      for (const [row, line] of screen.entries()) {
        context.fillStyle = colorOf(line);
        context.fillText(line, 0, row * cell.height);
      }
    } else {
      if (letters.length === 0) breakApart();
      for (const letter of letters) {
        move(letter, time, seconds);
        if (letter.y > height || letter.x < -size || letter.x > width) continue;
        const cos = Math.cos(letter.turn) * scale;
        const sin = Math.sin(letter.turn) * scale;
        context.setTransform(
          cos,
          sin,
          -sin,
          cos,
          letter.x * scale + left,
          letter.y * scale + top,
        );
        context.fillStyle = letter.color;
        context.fillText(letter.text, 0, 0);
      }
      drawBlast(time);
    }
    frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);

  return () => cancelAnimationFrame(frame);
}
