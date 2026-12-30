import { prefersStill } from '@/lib/motion';

/** Where everything is, in the drawing's 1600 by 420 units. */
export const START = 640;
export const GROUND = 372;
export const ship = { x: 960, y: 128, hatch: 32 };
/** The crops fall in rings, from the middle out. */
export const RINGS = 6;
/** The middle of the crop circle. */
const MIDDLE = 800;

const WALK = 190;
const JUMP = 300;
const GRAVITY = 900;
/** How close to the ship's middle counts as under it. */
const REACH = 24;
/** How close a click has to be to count as clicking whoever is there. */
const TOUCH = 48;

/** When each part of the visit starts, in milliseconds. */
const cues = {
  lift: 300,
  toCrops: 2100,
  press: 2900,
  draw: 3900,
  away: 7700,
  back: 11100,
  lower: 12300,
  gone: 14100,
  end: 15200,
};

/** `human` until the ship takes them, then `cow` for good. */
export type Act = 'human' | 'taken' | 'cow';

type Cast = {
  human: SVGGElement;
  cow: SVGGElement;
  ship: SVGGElement;
  beam: SVGGElement;
  /** The ground where the crops get pressed flat. */
  ground: SVGGElement;
  /** Each part of the crop circle, in the order the ship draws them. */
  marks: { x: number; y: number; element: SVGPathElement }[];
  hint: SVGGElement;
  /** Crops inside the circle, with the ring each group is in. */
  crops: { ring: number; element: SVGPathElement }[];
  /** As wide as the drawing, to tell which part of it is on screen. */
  field: HTMLElement;
};

type Limb = { element: SVGElement; swing: number; pivot: string };

const clamp = (value: number, low = 0, high = 1) =>
  Math.min(high, Math.max(low, value));
/** How far along a stretch of time is, from 0 to 1. */
const share = (time: number, from: number, to: number) =>
  clamp((time - from) / (to - from));
const ease = (value: number) => value * value * (3 - 2 * value);
/** On after `from`, off before `to`, with a short fade at both ends. */
const glow = (time: number, from: number, to: number) =>
  Math.min(share(time, from, from + 250), 1 - share(time, to - 250, to));

const show = (element: SVGElement, isShown: boolean) =>
  element.setAttribute('display', isShown ? 'inline' : 'none');

const limbsOf = (body: SVGGElement): Limb[] =>
  Array.from(body.querySelectorAll<SVGElement>('[data-swing]'), (element) => ({
    element,
    swing: Number(element.dataset.swing),
    pivot: element.dataset.pivot!,
  }));

/** Runs the farm: walking, jumping, and what happens under the ship. */
export function stageEncounter(cast: Cast, onAct: (act: Act) => void) {
  const isStill = prefersStill();
  const limbs = { human: limbsOf(cast.human), cow: limbsOf(cast.cow) };
  const held = new Set<-1 | 1>();
  let act: Act = 'human';
  let body: 'human' | 'cow' = 'human';
  let x = START;
  let height = 0;
  let speed = 0;
  let facing: -1 | 1 = 1;
  let stride = 0;
  let goal: number | null = null;
  let visitStarted: number | null = null;
  let last = 0;
  let frame = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const become = (next: Act) => {
    if (act === next) return;
    act = next;
    onAct(next);
  };

  const place = (y = GROUND - height, scale = 1, turn = 0) => {
    cast[body].setAttribute(
      'transform',
      `translate(${x} ${y}) rotate(${turn}) scale(${facing * scale} ${scale})`,
    );
    const angle = 26 * Math.sin(stride);
    for (const { element, swing, pivot } of limbs[body]) {
      element.setAttribute('transform', `rotate(${swing * angle} ${pivot})`);
    }
  };

  const fly = (shipX: number, shipY: number) => {
    cast.ship.setAttribute('transform', `translate(${shipX} ${shipY})`);
    cast.beam.setAttribute('opacity', '0');
  };

  /** Shines the beam from the hatch to a spot on the ground. */
  const shine = (
    from: number,
    to: { x: number; y: number },
    width: number,
    strength: number,
  ) => {
    fly(from, ship.y);
    cast.beam.setAttribute('opacity', `${strength}`);
    const across = to.x - from;
    const down = to.y - ship.y;
    for (const [index, element] of Array.from(cast.beam.children).entries()) {
      const half = index === 0 ? 1 : 0.45;
      element.setAttribute(
        'd',
        `M${-14 * half} ${ship.hatch}H${14 * half}L${across + width * half} ${down}H${across - width * half}Z`,
      );
    }
  };

  const press = (amount: number) => {
    cast.ground.setAttribute('opacity', `${amount}`);
    for (const { ring, element } of cast.crops) {
      element.setAttribute('opacity', `${1 - clamp(amount * RINGS - ring)}`);
    }
  };

  /** Draws the crop circle up to here, and returns the spot it's drawing. */
  const draw = (amount: number) => {
    const done = amount * cast.marks.length;
    for (const [index, { element }] of cast.marks.entries()) {
      element.setAttribute('opacity', `${clamp((done - index) * 1.5)}`);
    }
    const index = Math.min(cast.marks.length - 1, Math.floor(done));
    const spot = cast.marks[index]!;
    const next = cast.marks[index + 1] ?? spot;
    const between = clamp(done - index);
    return {
      x: spot.x + (next.x - spot.x) * between,
      y: spot.y + (next.y - spot.y) * between,
    };
  };

  /** Hangs whoever it is in the beam, from the ground up to the hatch. */
  const hang = (rise: number, time: number) => {
    const top = ship.y + ship.hatch;
    stride = time / 90;
    place(
      GROUND - rise * (GROUND - top),
      1 - 0.75 * rise,
      14 * Math.sin(time / 170) * Math.sin(Math.PI * clamp(rise * 1.2)),
    );
  };

  const bringCow = () => {
    body = 'cow';
    x = MIDDLE;
    facing = 1;
    show(cast.cow, true);
  };

  /** Draws the visit at one moment. Returns false once it's over. */
  const visit = (time: number) => {
    const feet = GROUND + 8;
    if (time < cues.toCrops) {
      x += (ship.x - x) * 0.1;
      const strength = glow(time, 0, cues.toCrops);
      shine(ship.x, { x: ship.x, y: feet }, 66, strength);
      hang(ease(share(time, cues.lift, cues.toCrops - 300)), time);
      return true;
    }
    show(cast.human, false);
    if (time < cues.press) {
      const moved = ease(share(time, cues.toCrops, cues.press));
      fly(ship.x + (MIDDLE - ship.x) * moved, ship.y);
      return true;
    }
    if (time < cues.draw) {
      // First the beam opens up and flattens the crops.
      const amount = ease(share(time, cues.press + 150, cues.draw - 200));
      const strength = glow(time, cues.press, cues.draw);
      shine(MIDDLE, { x: MIDDLE, y: feet }, 30 + 310 * amount, strength);
      press(amount);
      return true;
    }
    press(1);
    if (time < cues.away) {
      // Then it narrows and draws, and the ship leans after it.
      const spot = draw(share(time, cues.draw + 150, cues.away - 350));
      const lean = glow(time, cues.draw, cues.away);
      shine(MIDDLE + (spot.x - MIDDLE) * 0.3 * lean, spot, 16, lean);
      return true;
    }
    draw(1);
    if (time < cues.back) {
      const left = share(time, cues.away, cues.away + 900) ** 2;
      fly(MIDDLE + 1000 * left, ship.y - 90 * left);
      if (left === 1) become('taken');
      return true;
    }
    if (time < cues.lower) {
      const togo = (1 - share(time, cues.back, cues.lower)) ** 3;
      fly(MIDDLE - 1000 * togo, ship.y - 90 * togo);
      return true;
    }
    if (body === 'human') bringCow();
    if (time < cues.gone) {
      const strength = glow(time, cues.lower, cues.gone);
      shine(MIDDLE, { x: MIDDLE, y: feet }, 86, strength);
      hang(1 - ease(share(time, cues.lower + 200, cues.gone - 300)), time);
      return true;
    }
    const left = share(time, cues.gone, cues.end) ** 2;
    fly(MIDDLE + 1000 * left, ship.y - 90 * left);
    stride = 0;
    place();
    return time < cues.end;
  };

  const settle = () => {
    show(cast.ship, false);
    visitStarted = null;
    height = 0;
    speed = 0;
    become('cow');
    if (held.size > 0) wake();
  };

  const beginVisit = (now: number) => {
    visitStarted = now;
    goal = null;
    if (!isStill) return;
    // Less motion: the same story, told in two cuts.
    show(cast.human, false);
    show(cast.ship, false);
    press(1);
    draw(1);
    become('taken');
    timer = setTimeout(() => {
      bringCow();
      stride = 0;
      place();
      settle();
    }, 3000);
  };

  /** Phones only show the middle of the drawing, so nobody walks out of view. */
  const edges = () => {
    const { left, width } = cast.field.getBoundingClientRect();
    const at = (pixels: number) => ((pixels - left) / width) * 1600;
    return [Math.max(0, at(0)) + 40, Math.min(1600, at(innerWidth)) - 40];
  };

  const step = (now: number) => {
    const seconds = Math.min(50, now - last) / 1000;
    last = now;
    frame = 0;

    if (visitStarted !== null) {
      if (isStill) return;
      if (visit(now - visitStarted)) frame = requestAnimationFrame(step);
      else settle();
      return;
    }

    let direction = 0;
    if (held.size === 1) [direction] = held as unknown as [number];
    else if (goal !== null) direction = Math.sign(goal - x);

    if (direction !== 0) {
      const [low, high] = edges();
      const next = clamp(x + direction * WALK * seconds, low, high);
      const isThere = goal !== null && (goal - next) * direction <= 0;
      if (isThere || next === x) goal = null;
      facing = direction < 0 ? -1 : 1;
      x = next;
      stride += seconds * 11;
      show(cast.hint, false);
    } else {
      stride = 0;
    }

    if (speed !== 0 || height > 0) {
      height += speed * seconds;
      speed -= GRAVITY * seconds;
      if (height <= 0) {
        height = 0;
        speed = 0;
      }
    }
    place();

    if (act === 'human' && Math.abs(x - ship.x) < REACH) {
      height = 0;
      beginVisit(now);
    }
    if (direction !== 0 || height > 0 || visitStarted !== null) wake(now);
  };

  const wake = (now = performance.now()) => {
    if (frame) return;
    last = now;
    frame = requestAnimationFrame(step);
  };

  const jump = () => {
    if (visitStarted !== null || height > 0) return;
    speed = JUMP;
    wake();
  };

  place();

  return {
    jump,
    /** A click jumps if it's on whoever is there. Otherwise they walk to it. */
    touch(at: number) {
      if (visitStarted !== null) return;
      if (Math.abs(at - x) < TOUCH) return jump();
      goal = at;
      wake();
    },
    hold(direction: -1 | 1) {
      if (visitStarted !== null) return;
      goal = null;
      held.add(direction);
      wake();
    },
    letGo(direction?: -1 | 1) {
      if (direction) held.delete(direction);
      else held.clear();
      // Letting go of one of two keys carries on with the other.
      if (held.size > 0) wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    },
  };
}
