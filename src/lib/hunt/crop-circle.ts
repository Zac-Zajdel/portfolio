/** The crop circle, laid flat on a field that you see from the side. */
const center = { x: 800, y: 364 };
const reach = { x: 340, y: 50 };
/** How much bigger things look toward the front of the field. */
const TILT = 0.16;

type Spot = { x: number; y: number };

/** A point on the ground. The whole design fits within 1 of the middle. */
function onGround(radius: number, angle: number): Spot {
  const depth = radius * Math.sin(angle);
  const size = 1 + TILT * depth;
  return {
    x: center.x + reach.x * radius * Math.cos(angle) * size,
    y: center.y + reach.y * depth * size,
  };
}

/** How far a spot in the drawing is from the middle of the design. */
export function distanceFrom({ x, y }: Spot) {
  const down = (y - center.y) / reach.y;
  const depth = (Math.sqrt(Math.max(0, 1 + 4 * TILT * down)) - 1) / (2 * TILT);
  const size = 1 + TILT * depth;
  return Math.hypot((x - center.x) / (reach.x * size), depth);
}

const shape = (spots: Spot[]) =>
  `M${spots.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;

const steps = (count: number) => Array.from({ length: count }, (_, i) => i);
const TURN = Math.PI * 2;

/** A flat circle somewhere in the design. */
function disc(radius: number, angle: number, size: number) {
  const x = radius * Math.cos(angle);
  const y = radius * Math.sin(angle);
  const edge = steps(28).map((step) => {
    const turn = (step / 28) * TURN;
    const across = x + size * Math.cos(turn);
    const down = y + size * Math.sin(turn);
    return onGround(Math.hypot(across, down), Math.atan2(down, across));
  });
  return { d: shape(edge), ...onGround(radius, angle) };
}

/** Part of a ring around the middle. */
function band(inner: number, outer: number, from: number, to: number) {
  const along = steps(9).map((step) => from + ((to - from) * step) / 8);
  const edge = [
    ...along.map((angle) => onGround(outer, angle)),
    ...along.toReversed().map((angle) => onGround(inner, angle)),
  ];
  return { d: shape(edge), ...onGround(outer, (from + to) / 2) };
}

const ARMS = 6;
const RIM = 24;

/** Everything the ship draws, in order: the middle, six curling arms, the rim. */
export const marks = [
  disc(0, 0, 0.13),
  ...steps(ARMS).map((part) =>
    band(0.18, 0.225, (part / ARMS) * TURN, ((part + 1) / ARMS) * TURN),
  ),
  ...steps(ARMS).flatMap((arm) =>
    [
      [0.36, 0.095],
      [0.55, 0.085],
      [0.72, 0.062],
      [0.85, 0.04],
    ].map(([radius, size], index) =>
      disc(radius!, (arm / ARMS) * TURN + index * 0.32, size!),
    ),
  ),
  // Every third piece of the rim is missing, like a message in code.
  ...steps(RIM)
    .filter((part) => part % 3 !== 2)
    .map((part) =>
      band(0.95, 1, (part / RIM) * TURN, ((part + 0.86) / RIM) * TURN),
    ),
];

/** The ground under the design, where the crops are pressed flat. */
export const pressed = disc(0, 0, 1.03).d;

/** The way the flat crops lie, curling out from the middle. */
export const swirl = steps(18)
  .map((line) => {
    const curl = steps(14).map((step) => {
      const radius = 0.27 + (0.66 * step) / 13;
      return onGround(radius, (line / 18) * TURN + radius * 1.9);
    });
    return shape(curl).replace('Z', '');
  })
  .join('');
