import { type CSSProperties, useState } from 'react';
import { Cat } from '@/components/hunt/cat';
import { Hotspot, Stage } from '@/components/hunt/stage';

/** How far across the drawing each one is. */
const lamps = [100, 615, 1120, 1500];
const overCat = 615;
const cups = [290, 810, 1290];

/** The cafe. Every cup steams, every lamp has a switch, and the cat hates light. */
export default function Cafe() {
  const [lit, setLit] = useState<number[]>([]);

  return (
    <div
      className="contents"
      // The steam and the cat below replace the ones in the drawing.
      style={{ '--scene-front': 'none' } as CSSProperties}
    >
      <Stage art={<Cat isScared={lit.includes(overCat)} />}>
        {lamps.map((x, index) => (
          <Lamp
            key={x}
            x={x}
            label={`Lamp ${index + 1}`}
            isOn={lit.includes(x)}
            onClick={() =>
              setLit(
                lit.includes(x)
                  ? lit.filter((lamp) => lamp !== x)
                  : [...lit, x],
              )
            }
          />
        ))}
        {cups.map((x, index) => (
          <Cup
            key={x}
            x={x}
            label={`Cup of coffee ${index + 1}`}
          />
        ))}
      </Stage>
    </div>
  );
}

type ThingProps = { x: number; label: string };

type LampProps = ThingProps & { isOn: boolean; onClick: () => void };

function Lamp({ x, label, isOn, onClick }: LampProps) {
  const box = [x - 45, 98, 90, 92] as const;

  return (
    <Hotspot
      label={label}
      aria-pressed={isOn}
      box={box}
      className="group"
      onClick={onClick}
    >
      <svg
        viewBox={box.join(' ')}
        aria-hidden
        className={`pointer-events-none size-full overflow-visible transition-opacity duration-300 ${isOn ? '' : 'opacity-0 group-hover:pointer-fine:opacity-35'}`}
      >
        <defs>
          <linearGradient
            id={`light-${x}`}
            x2="0"
            y2="1"
          >
            <stop
              stopColor="#f5b83d"
              stopOpacity="0.6"
            />
            <stop
              offset="1"
              stopColor="#f5b83d"
              stopOpacity="0"
            />
          </linearGradient>
        </defs>
        <path
          d={`M${x - 28} 177H${x + 28}L${x + 120} 384H${x - 120}Z`}
          fill={`url(#light-${x})`}
        />
        <path
          d={`M${x - 28} 176q0 -26 28 -26t28 26zM${x - 10} 177a10 10 0 0 0 20 0z`}
          fill="#f5b83d"
          strokeWidth="2"
          strokeLinejoin="round"
          className="stroke-accent"
        />
      </svg>
    </Hotspot>
  );
}

/** Three wisps over the cup, each starting a little after the last. */
const wisps = [0, 1, 2].map((index) => ({ index, delay: -0.35 * index }));
const wave = 'q-8 -11.2 0 -20.8t0 -20.8';

function Cup({ x, label }: ThingProps) {
  const [isSteaming, setIsSteaming] = useState(false);
  const box = [x - 14, 158, 102, 112] as const;

  const steam = (delay = 0) =>
    wisps.map((wisp) => (
      <path
        key={wisp.index}
        d={`M${x + 14.4 + wisp.index * 14.4} 205.4${wave}`}
        className={
          isSteaming
            ? 'origin-bottom animate-steam [transform-box:fill-box]'
            : ''
        }
        style={{ animationDelay: `${wisp.delay - delay}s` }}
      />
    ));

  return (
    <Hotspot
      label={label}
      aria-pressed={isSteaming}
      box={box}
      className="group"
      onClick={() => setIsSteaming(!isSteaming)}
    >
      <svg
        viewBox={box.join(' ')}
        aria-hidden
        fill="none"
        strokeLinecap="round"
        className={`pointer-events-none size-full overflow-visible stroke-accent opacity-80 ${isSteaming ? 'stroke-2' : 'stroke-[1.5] [stroke-opacity:0.5] group-hover:pointer-fine:[stroke-opacity:1]'}`}
      >
        {steam()}
        {isSteaming && steam(1.3)}
      </svg>
    </Hotspot>
  );
}
