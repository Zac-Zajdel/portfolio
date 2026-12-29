import {
  type CSSProperties,
  Fragment,
  type MouseEvent,
  type Ref,
  useEffect,
  useRef,
  useState,
} from 'react';
import drawing from '@/assets/scenes/close-encounter-field.svg?raw';
import { DecryptedText } from '@/components/decrypted-text';
import { Hotspot, Stage } from '@/components/hunt/stage';
import {
  type Act,
  GROUND,
  RINGS,
  ship,
  stageEncounter,
  START,
} from '@/lib/hunt/encounter';
import { distanceFrom, marks, pressed, swirl } from '@/lib/hunt/crop-circle';
import { pathsIn } from '@/lib/hunt/paths';

/** Each row of crops, split into what the ship leaves standing and what it doesn't. */
const rows = pathsIn(drawing).map((row) => {
  const standing: string[] = [];
  const rings = Array.from({ length: RINGS }, (): string[] => []);
  let y = 0;
  for (const stalk of row.split(/(?=M)/)) {
    const spot = /^M([\d.]+) ([\d.]+)/.exec(stalk)!;
    y = Number(spot[2]);
    const out = distanceFrom({ x: Number(spot[1]), y });
    (rings[Math.floor(out * RINGS)] ?? standing).push(stalk);
  }
  return {
    y,
    standing: standing.join(''),
    rings: rings.map((ring) => ring.join('')),
  };
});

const lights = [
  [-62, 9],
  [-32, 14],
  [0, 15.5],
  [32, 14],
  [62, 9],
] as const;

/** What the ship says once it has someone. It's gone before the ship comes back. */
const MESSAGE = 'One human. Thank you.';
const MESSAGE_MS = 2400;

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

/**
 * A farm with a visitor. Arrow keys or a click walk the person around, clicking
 * them makes them jump, and the ship takes a close interest.
 */
export default function Encounter() {
  const [act, setAct] = useState<Act>('human');
  const hide = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [isShown, setIsShown] = useState(false);
  const human = useRef<SVGGElement>(null);
  const cow = useRef<SVGGElement>(null);
  const saucer = useRef<SVGGElement>(null);
  const beam = useRef<SVGGElement>(null);
  const ground = useRef<SVGGElement>(null);
  const design = useRef<SVGGElement>(null);
  const hint = useRef<SVGGElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const crops = useRef(new Map<SVGPathElement, number>());
  const encounter = useRef<ReturnType<typeof stageEncounter>>(null);

  useEffect(() => {
    const running = stageEncounter(
      {
        human: human.current!,
        cow: cow.current!,
        ship: saucer.current!,
        beam: beam.current!,
        ground: ground.current!,
        marks: marks.map(({ x, y }, index) => ({
          x,
          y,
          element: design.current!.children[index] as SVGPathElement,
        })),
        hint: hint.current!,
        crops: Array.from(crops.current, ([element, ring]) => ({
          element,
          ring,
        })),
        field: field.current!,
      },
      (next) => {
        setAct(next);
        // The cow needs no explaining. It has the same cap on.
        setIsShown(next === 'taken');
        clearTimeout(hide.current);
        hide.current = setTimeout(() => setIsShown(false), MESSAGE_MS);
      },
    );
    encounter.current = running;

    const directionOf = ({ key }: KeyboardEvent) =>
      key === 'ArrowLeft' ? -1 : key === 'ArrowRight' ? 1 : null;
    const onKeyDown = (event: KeyboardEvent) => {
      const direction = directionOf(event);
      // Alt and an arrow key goes back a page, and the theme menu uses arrows too.
      const isTaken =
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
      if (!direction || isTaken || isTyping(event.target)) return;
      if (document.querySelector('dialog[open]')) return;
      const { top, bottom } = field.current!.getBoundingClientRect();
      if (bottom > 0 && top < innerHeight) running.hold(direction);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      const direction = directionOf(event);
      if (direction) running.letGo(direction);
    };
    const onBlur = () => running.letGo();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      running.stop();
      clearTimeout(hide.current);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  const onClick = (event: MouseEvent<HTMLElement>) => {
    // A click without a pointer came from the keyboard.
    if (event.detail === 0) return encounter.current?.jump();
    const area = event.currentTarget.getBoundingClientRect();
    encounter.current?.touch(((event.clientX - area.left) / area.width) * 1600);
  };

  const cropsIn = (isFront: boolean) =>
    rows
      .filter(({ y }) => y > GROUND === isFront)
      .map(({ y, standing, rings }) => (
        <Fragment key={y}>
          <path d={standing} />
          {rings.map(
            (ring, index) =>
              ring && (
                <path
                  key={ring}
                  ref={(element) => {
                    if (!element) return;
                    const all = crops.current;
                    all.set(element, index);
                    return () => {
                      all.delete(element);
                    };
                  }}
                  d={ring}
                />
              ),
          )}
        </Fragment>
      ));

  return (
    <div
      className="group contents"
      // The parts below replace the crops, ship and person in the drawing.
      style={{ '--scene-front': 'none' } as CSSProperties}
    >
      <Stage
        art={
          <>
            <g
              fill="none"
              strokeOpacity=".5"
              strokeWidth="1.5"
            >
              {cropsIn(false)}
            </g>
            <g
              ref={ground}
              opacity="0"
              className="stroke-none"
            >
              <path d={pressed} />
              <path
                d={pressed}
                className="fill-accent"
                opacity=".12"
              />
              <path
                d={swirl}
                fill="none"
                className="stroke-accent"
                strokeOpacity=".4"
                strokeWidth="1.5"
              />
            </g>
            <g
              ref={design}
              className="fill-accent-2 stroke-none"
            >
              {marks.map(({ d }) => (
                <path
                  key={d}
                  d={d}
                  opacity="0"
                />
              ))}
            </g>

            <Human ref={human} />
            <Cow ref={cow} />
            <g
              fill="none"
              strokeOpacity=".8"
              strokeWidth="1.5"
            >
              {cropsIn(true)}
            </g>

            {/* Arrow keys, so it's clear that they walk. */}
            <g
              ref={hint}
              transform={`translate(${START} 274)`}
              className="stroke-accent-2"
            >
              <path d="M-27 -11h23v22h-23zM4 -11h23v22h-23z" />
              <path
                d="M-10 0H-21l4 -4m-4 4l4 4M10 0H21l-4 -4m4 4l-4 4"
                fill="none"
              />
            </g>

            <g
              ref={saucer}
              transform={`translate(${ship.x} ${ship.y})`}
            >
              <g
                ref={beam}
                opacity="0"
                className="fill-accent-2 stroke-none"
              >
                <path opacity=".2" />
                <path opacity=".3" />
              </g>
              <Saucer />
            </g>
          </>
        }
      >
        <div
          ref={field}
          className="absolute inset-0"
        />
        <Hotspot
          label={act === 'cow' ? 'Make the cow jump' : 'Make the person jump'}
          box={[0, 250, 1600, 170]}
          // An outline this wide looks like lines across the page, so the ring at
          // their feet shows keyboard focus instead. Clicks don't take focus.
          className="touch-manipulation outline-none select-none"
          onMouseDown={(event) => event.preventDefault()}
          onClick={onClick}
        />
      </Stage>

      {/* The same story for anyone who can't see the cap. */}
      <p
        role="status"
        className="sr-only"
      >
        {act === 'taken' && MESSAGE}
        {act === 'cow' && 'The ship leaves a cow, wearing the same cap.'}
      </p>
      <div
        aria-hidden
        className={`absolute inset-x-0 top-[calc(100%*70/420)] flex justify-center px-4 transition-opacity duration-300 ${isShown ? '' : 'opacity-0'}`}
      >
        <p className="flex min-h-10 items-center rounded-theme border border-accent-2 bg-surface px-4 py-1.5 text-sm font-medium">
          <DecryptedText
            text={MESSAGE}
            active={isShown}
            alien
          />
        </p>
      </div>
    </div>
  );
}

const FocusRing = () => (
  <ellipse
    rx="34"
    ry="7"
    className="fill-none stroke-accent-2 opacity-0 group-has-[button:focus-visible]:opacity-100"
  />
);

type PartProps = { ref: Ref<SVGGElement> };

/** Both of these face right, with their feet at 0, 0. */
function Human({ ref }: PartProps) {
  return (
    <g
      ref={ref}
      transform={`translate(${START} ${GROUND})`}
      className="stroke-fg"
    >
      <FocusRing />
      <g
        fill="none"
        strokeWidth="4"
      >
        <path
          d="M-3 -27L-5 0h4"
          data-swing="1"
          data-pivot="-3 -27"
        />
        <path
          d="M3 -27L5 0h4"
          data-swing="-1"
          data-pivot="3 -27"
        />
      </g>
      <path d="M-7 -50H7L9 -25H-9z" />
      <path
        d="M0 -46L-2 -29"
        fill="none"
        strokeWidth="4"
        data-swing="-1"
        data-pivot="0 -46"
      />
      <circle
        cy="-59"
        r="8"
      />
      <Cap y={-61} />
    </g>
  );
}

function Cow({ ref }: PartProps) {
  return (
    <g
      ref={ref}
      display="none"
      className="stroke-fg"
    >
      <FocusRing />
      <g
        fill="none"
        strokeWidth="4"
      >
        <path
          d="M-27 -22V0"
          data-swing="0.8"
          data-pivot="-27 -22"
        />
        <path
          d="M-19 -22V0"
          data-swing="-0.8"
          data-pivot="-19 -22"
        />
        <path
          d="M15 -22V0"
          data-swing="0.8"
          data-pivot="15 -22"
        />
        <path
          d="M23 -22V0"
          data-swing="-0.8"
          data-pivot="23 -22"
        />
      </g>
      <path
        d="M-34 -44C-44 -42 -43 -30 -41 -22L-44 -16"
        fill="none"
        data-swing="0.4"
        data-pivot="-34 -44"
      />
      <path d="M-18 -21C-16 -11 -7 -11 -5 -21Z" />
      <path d="M-34 -46C-20 -52 12 -51 26 -50L31 -26C18 -18 -22 -18 -32 -23C-38 -28 -38 -40 -34 -46Z" />
      <path
        d="M-24 -49C-12 -51 -8 -42 -14 -37C-22 -31 -30 -40 -24 -49ZM4 -34C12 -40 20 -34 17 -28C12 -22 0 -26 4 -34Z"
        className="fill-fg stroke-none"
      />
      <path d="M22 -50L32 -62C40 -66 49 -60 56 -48L54 -40C46 -37 36 -39 31 -41Z" />
      <path d="M32 -60L21 -62L27 -54Z" />
      <circle
        cx="42"
        cy="-54"
        r="1.8"
        className="fill-fg stroke-none"
      />
      <path
        d="M50 -51L48 -40"
        fill="none"
      />
      {/* It's still them. */}
      <Cap
        x={38}
        y={-63}
      />
    </g>
  );
}

const Cap = ({ x = 0, y }: { x?: number; y: number }) => (
  <path
    d={`M${x - 9} ${y}a9 9 0 0 1 18 0h7z`}
    className="fill-accent"
  />
);

function Saucer() {
  return (
    <g className="animate-hover">
      <path d={`M-20 20H20L14 ${ship.hatch}H-14z`} />
      <path d="M-34 -12C-34 -54 34 -54 34 -12z" />
      <path d="M-8 -14C-16 -28 -9 -38 0 -38S16 -28 8 -14z" />
      <path
        d="M-7 -28l5 3v3zM7 -28l-5 3v3z"
        className="fill-accent-2 stroke-none"
      />
      <path d="M-92 2C-70 -14 -34 -18 0 -18S70 -14 92 2C70 18 34 24 0 24S-70 18 -92 2z" />
      <path
        d="M-92 2C-50 12 50 12 92 2"
        fill="none"
      />
      <text
        y="1"
        textAnchor="middle"
        className="fill-accent stroke-none font-alien text-[13px] tracking-widest"
      >
        kecksburg
      </text>
      {lights.map(([x, y], index) => (
        <circle
          key={x}
          cx={x}
          cy={y}
          r="3.5"
          className="animate-sweep-fast fill-accent-2 stroke-none"
          style={{ animationDelay: `${index * 0.15}s` }}
        />
      ))}
    </g>
  );
}
