import { useEffect, useState } from 'react';
import { Hotspot, Stage } from '@/components/hunt/stage';
import Ticket from '@/components/hunt/ticket';
import { markFound, useHunt } from '@/lib/hunt/progress';
import { prefersStill } from '@/lib/motion';

/** How long the lights take to cross the globe once, in milliseconds. */
const PASS = 1900;

const globe = { x: 214, y: 122, radius: 43 };
const box = [160, 68, 108, 108] as const;

const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** Lights spaced evenly around a ball, then flattened the way you'd see them. */
const lights = [-66, -44, -22, 0, 22, 44, 66].flatMap((latitude, row) => {
  const around = [7, 9, 11, 12, 11, 9, 7][row]!;
  return Array.from({ length: around }, (_, index) => {
    const longitude = -80 + (160 * index) / (around - 1);
    const width = Math.cos(radians(latitude)) * Math.sin(radians(longitude));
    return {
      id: `${latitude} ${longitude}`,
      x: globe.x + globe.radius * width,
      y: globe.y - globe.radius * Math.sin(radians(latitude)),
      isBlue: (row + index) % 3 === 0,
      // Sweeps from left to right, and slightly upward.
      delay: 0.75 * ((longitude + 80) / 160 + (latitude + 66) / 600),
    };
  });
});

// Each light stays dark until the sweep reaches it. Without a pointer to hover
// with, it lights up on its own now and then.
const idle =
  'group-hover:animate-sweep-fast group-focus-visible:animate-sweep-fast pointer-coarse:animate-sweep motion-reduce:group-hover:opacity-100 motion-reduce:group-focus-visible:opacity-100 motion-reduce:pointer-coarse:opacity-100';
const lit = 'animate-sweep-fast motion-reduce:opacity-100';

/** Dallas. Point at the globe to light it up, or click it for the ticket. */
export function ReunionTower() {
  const [isOpen, setIsOpen] = useState(false);
  const [isPassing, setIsPassing] = useState(false);
  const [passes, setPasses] = useState(0);
  // Once it's been clicked, the lights stay on.
  const isLit = useHunt().found.includes('ticket') || isPassing;

  // The lights cross the globe once before the ticket shows up.
  useEffect(() => {
    if (!isPassing) return;
    const isStill = prefersStill();
    const timer = setTimeout(
      () => {
        markFound('ticket');
        setIsPassing(false);
        setIsOpen(true);
      },
      isStill ? 0 : PASS,
    );
    return () => clearTimeout(timer);
  }, [isPassing]);

  return (
    <>
      <Stage>
        <Hotspot
          label="Reunion Tower"
          box={box}
          className="group rounded-full"
          onClick={() => {
            if (isPassing) return;
            setIsPassing(true);
            setPasses(passes + 1);
          }}
        >
          {/* A new key starts the lights over from the left. */}
          <svg
            key={passes}
            viewBox={box.join(' ')}
            aria-hidden
          >
            {lights.map((light) => (
              <circle
                key={light.id}
                cx={light.x}
                cy={light.y}
                r="2.6"
                style={{
                  animationDelay: `${light.delay}s`,
                  animationIterationCount: isPassing ? 1 : undefined,
                }}
                className={`opacity-0 ${isLit ? lit : idle} ${light.isBlue ? 'fill-accent-2' : 'fill-accent'}`}
              />
            ))}
          </svg>
        </Hotspot>
      </Stage>

      {isOpen && <Ticket onClose={() => setIsOpen(false)} />}
    </>
  );
}
