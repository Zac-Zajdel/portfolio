import { type CSSProperties, useEffect, useState } from 'react';
import { Card } from '@/components/hunt/card';
import { FourNotes } from '@/components/hunt/four-notes';
import { Hotspot, Stage } from '@/components/hunt/stage';
import { cityWindows } from '@/lib/hunt/city-windows';
import { markFound, useHunt } from '@/lib/hunt/progress';
import { prefersStill } from '@/lib/motion';

const RIDE_SECONDS = 4;

// One car pulls the other, so they trade places.
const climb = 'translate(86px, -77.6px)';
const descend = 'translate(-86px, 77.6px)';

// prettier-ignore
const stars = [
  [40, 150], [96, 92], [172, 128], [238, 78], [318, 142], [384, 96],
  [452, 158], [536, 84], [604, 130], [1016, 88], [1176, 112], [1250, 82],
  [1338, 128], [1408, 84], [1474, 148], [1592, 96],
] as const;

// The car's lights flash when you point at the incline, or now and then on phones.
const waiting =
  'opacity-0 group-has-[button:hover]:animate-flash group-has-[button:hover]:opacity-100 group-has-[button:focus-visible]:animate-flash group-has-[button:focus-visible]:opacity-100 pointer-coarse:animate-sweep motion-reduce:pointer-coarse:opacity-100';

type Ride = 'bottom' | 'climbing' | 'top';

/** Pittsburgh. Click the incline to ride it, and the city lights up at the top. */
export default function Incline() {
  const [isCardOpen, setIsCardOpen] = useState(false);
  const hasTicket = useHunt().found.includes('ticket');
  const [ride, setRide] = useState<Ride>('bottom');

  useEffect(() => {
    if (ride !== 'climbing') return;
    const isStill = prefersStill();
    const timer = setTimeout(
      () => setRide('top'),
      isStill ? 0 : RIDE_SECONDS * 1000,
    );
    return () => clearTimeout(timer);
  }, [ride]);

  // Leave time to enjoy the view before the next clue shows up.
  useEffect(() => {
    if (ride !== 'top') return;
    const timer = setTimeout(() => {
      markFound('notes');
      setIsCardOpen(true);
    }, 1800);
    return () => clearTimeout(timer);
  }, [ride]);

  const isUp = ride !== 'bottom';
  const isLit = ride === 'top';

  const car = (transform: string): CSSProperties => ({
    transform: isUp ? transform : undefined,
    transition: `transform ${RIDE_SECONDS}s ease-in-out`,
  });
  const light = (delay: number): CSSProperties => ({
    opacity: isLit ? 1 : 0,
    transition: `opacity 450ms ${isLit ? delay : 0}s`,
  });

  return (
    <div
      className="group contents"
      // The cars below replace the ones in the drawing.
      style={{ '--scene-front': 'none' } as CSSProperties}
    >
      <Stage
        art={
          <>
            {stars.map(([x, y], index) => (
              <circle
                key={x}
                cx={x}
                cy={y}
                r="2"
                className="fill-fg stroke-none"
                style={light(index * 0.04)}
              />
            ))}
            {cityWindows.map((windows, index) => (
              <path
                key={windows}
                d={windows}
                fill="none"
                strokeWidth="6"
                strokeLinecap="butt"
                style={light(0.1 + index * 0.2)}
              />
            ))}

            <g style={car(descend)}>
              <path d="M1475 227.8h26v22h-26z" />
              <path d="M1472 222.8h32v5h-32z" />
              <path d="M1480 233.8h6v8h-6zM1490 233.8h6v8h-6z" />
            </g>
            <g style={car(climb)}>
              <path d="M1411 285.6h26v22h-26z" />
              <path d="M1408 280.6h32v5h-32z" />
              <path d="M1416 291.6h6v8h-6zM1426 291.6h6v8h-6z" />
              <path
                d="M1416 291.6h6v8h-6zM1426 291.6h6v8h-6z"
                className={`fill-accent ${isUp ? '' : waiting}`}
              />
            </g>

            {/* Both stations again, so the cars pull in behind them. */}
            <path d="M1530 164h46v40h-46z" />
            <path d="M1523 165L1553 143L1583 165z" />
            <path
              d="M1539 176h9v12h-9zM1558 176h9v12h-9z"
              className="transition-[fill] duration-450"
              style={isLit ? { fill: 'var(--accent)' } : undefined}
            />
            <path d="M1356 328h32v24h-32z" />
            <path d="M1350 329L1372 313L1394 329z" />
            <path d="M1367 337h10v15h-10z" />
          </>
        }
      >
        <Hotspot
          label={isUp ? 'Ride the incline back down' : 'Ride the incline'}
          box={[1345, 135, 250, 217]}
          onClick={() => setRide(isUp ? 'bottom' : 'climbing')}
        />
      </Stage>
      <p
        role="status"
        className="sr-only"
      >
        {isLit && 'You’re at the top. The whole city is lit up.'}
      </p>
      {isCardOpen && hasTicket && (
        <FourNotes onClose={() => setIsCardOpen(false)} />
      )}
      {isCardOpen && !hasTicket && (
        <Card
          title="Nice view, right?"
          done="Got it"
          onClose={() => setIsCardOpen(false)}
        >
          <p>
            You rode without a ticket, though. You can get one in Dallas. Start
            with Lone Star and look for something to click.
          </p>
        </Card>
      )}
    </div>
  );
}
