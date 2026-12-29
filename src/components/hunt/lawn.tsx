import {
  type CSSProperties,
  Fragment,
  type MouseEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { LaptopThief } from '@/components/hunt/laptop-thief';
import { Hotspot, Stage } from '@/components/hunt/stage';
import { flowers, ground, growLawn, rows } from '@/lib/hunt/lawn';
import { prefersStill } from '@/lib/motion';

/** What it says, by how many seconds someone has been touching grass. */
const messages = [
  [15, 'Okay, now go try the real kind.'],
  [10, 'You know this is still a screen, right?'],
  [5, 'That’s a personal best for most people.'],
  [1, 'Grass touched.'],
] as const;
const LIMIT = messages[0][0];

/** A mouse that stops moving is resting, not touching. */
const RESTS_AFTER = 700;
const HIDES_AFTER = 3000;
const BREEZE_EVERY = 9000;

/**
 * The prize. The grass bends when you touch it, and it keeps count. The laptop
 * doesn't last long.
 */
export default function Lawn() {
  const [seconds, setSeconds] = useState(0);
  const [isShown, setIsShown] = useState(false);
  const [isTaken, setIsTaken] = useState(false);
  const [isScolding, setIsScolding] = useState(false);
  const rowRefs = useRef<(SVGPathElement | null)[]>([]);
  const flowerRefs = useRef<(SVGGElement | null)[]>([]);
  const lawn = useRef<ReturnType<typeof growLawn>>(null);
  const total = useRef(0);
  const rest = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hide = useRef<ReturnType<typeof setTimeout>>(undefined);

  // It stops counting at the last message, as if it's cutting you off.
  const count = useCallback((elapsed: number) => {
    total.current = Math.min(LIMIT, total.current + elapsed);
    setSeconds(Math.floor(total.current));
  }, []);

  useEffect(() => {
    const grown = growLawn({
      rows: rowRefs.current.filter((row) => row !== null),
      flowers: flowerRefs.current.filter((flower) => flower !== null),
      onTouch: count,
      isStill: prefersStill(),
    });
    lawn.current = grown;
    // A breeze now and then hints that the grass can move.
    const breeze = setInterval(() => {
      if (total.current === 0) grown.blow();
    }, BREEZE_EVERY);
    return () => {
      grown.stop();
      clearInterval(breeze);
      clearTimeout(rest.current);
      clearTimeout(hide.current);
    };
  }, [count]);

  const letGo = () => {
    clearTimeout(rest.current);
    clearTimeout(hide.current);
    lawn.current?.touch(null);
    hide.current = setTimeout(() => setIsShown(false), HIDES_AFTER);
  };

  const scold = () => {
    clearTimeout(hide.current);
    setIsScolding(true);
    setIsShown(true);
    hide.current = setTimeout(() => setIsShown(false), HIDES_AFTER + 1500);
  };

  const touch = (event: PointerEvent<HTMLElement>) => {
    const isMouse = event.pointerType === 'mouse';
    const area = event.currentTarget.getBoundingClientRect();
    clearTimeout(rest.current);
    clearTimeout(hide.current);
    setIsScolding(false);
    setIsShown(true);
    lawn.current?.touch(((event.clientX - area.left) / area.width) * 1600);
    if (isMouse) rest.current = setTimeout(letGo, RESTS_AFTER);
  };

  const onClick = (event: MouseEvent) => {
    // A click without a pointer came from the keyboard. Each one counts for a
    // second.
    if (event.detail > 0) return;
    setIsScolding(false);
    setIsShown(true);
    lawn.current?.blow();
    count(1);
    letGo();
  };

  const message = messages.find(([after]) => seconds >= after)?.[1];

  return (
    <div
      className="contents"
      // The grass below replaces the grass in the drawing.
      style={{ '--scene-front': 'none' } as CSSProperties}
    >
      <Stage
        art={
          <>
            <path d={ground} />
            <LaptopThief
              isTaken={isTaken}
              onGrab={scold}
            />
            {rows.map((row, index) => (
              <Fragment key={row}>
                {index === rows.length - 1 &&
                  flowers.map(({ x, stem, head }, flower) => (
                    <g
                      key={x}
                      ref={(element) => {
                        flowerRefs.current[flower] = element;
                      }}
                    >
                      <path
                        d={stem}
                        fill="none"
                      />
                      <path d={head} />
                    </g>
                  ))}
                <path
                  ref={(element) => {
                    rowRefs.current[index] = element;
                  }}
                  d={row}
                  fill="none"
                  // The back row is fainter.
                  {...(index === 0 && { strokeOpacity: 0.5, strokeWidth: 1.5 })}
                />
              </Fragment>
            ))}
          </>
        }
      >
        {!isTaken && (
          <Hotspot
            label="Pick up the laptop"
            box={[834, 254, 120, 71]}
            onClick={() => setIsTaken(true)}
          />
        )}
        <Hotspot
          label="Touch the grass"
          box={[0, 325, 1600, 95]}
          className="touch-pan-y select-none"
          onClick={onClick}
          onPointerDown={touch}
          onPointerMove={touch}
          onPointerUp={(event) => event.pointerType !== 'mouse' && letGo()}
          onPointerCancel={letGo}
          onPointerLeave={letGo}
        />
      </Stage>

      <div
        className={`absolute inset-x-0 top-[calc(100%*46/420)] flex justify-center px-4 transition-opacity duration-300 ${isShown ? '' : 'opacity-0'}`}
      >
        <p className="flex min-h-10 items-center gap-3 rounded-theme border bg-surface px-3 py-1.5 text-sm font-medium">
          {!isScolding && (
            <span
              aria-hidden
              className="text-accent tabular-nums"
            >
              0:{String(seconds).padStart(2, '0')}
            </span>
          )}
          <span role="status">
            {isScolding ? 'You were supposed to be outside.' : message}
          </span>
        </p>
      </div>
    </div>
  );
}
