import { type CSSProperties, useRef, useState } from 'react';
import drawing from '@/assets/scenes/gruvbox-trees.svg?raw';
import { Squirrel } from '@/components/hunt/squirrel';
import { Hotspot, Stage } from '@/components/hunt/stage';
import { pathsIn } from '@/lib/hunt/paths';

const PARTS = 5;
const paths = pathsIn(drawing);

/** The front trees, each drawn as a trunk and then four layers of branches. */
const trees = Array.from({ length: paths.length / PARTS }, (_, index) => {
  const parts = paths.slice(index * PARTS, (index + 1) * PARTS);
  const [, left, top] = /^M([\d.]+) ([\d.]+)/.exec(parts[0]!)!.map(Number);
  const [, x, tip] = /^M([\d.]+) ([\d.]+)/.exec(parts[PARTS - 1]!)!.map(Number);
  const height = Number(/v([\d.]+)/.exec(parts[0]!)![1]);
  return { x: x!, tip: tip!, base: top! + height, trunk: x! - left!, parts };
});
type Tree = (typeof trees)[number];

// Phones only show the middle, so it never hides anywhere they can't reach.
const hideouts = trees.filter(({ x }) => x > 440 && x < 1150);

/** How many times to find it before they all come down. */
const GOAL = 3;

type Escape = { id: string; from: Tree; to: Tree | null; delay: number };

/** The valley. The first tree anyone touches has a squirrel in it. */
export default function Forest() {
  const [shakes, setShakes] = useState<Record<number, number>>({});
  const [count, setCount] = useState(0);
  // No hideout yet means that it's in whichever tree gets touched first.
  const [hideout, setHideout] = useState<Tree | null>(null);
  const [escapes, setEscapes] = useState<Escape[]>([]);
  const running = useRef(0);

  const shake = (shaken: Tree[]) =>
    setShakes((previous) => {
      const next = { ...previous };
      for (const { x } of shaken) next[x] = (next[x] ?? 0) + 1;
      return next;
    });

  const touch = (tree: Tree) => {
    // Nothing else moves until the squirrel has settled in.
    if (escapes.length > 0) return;
    if (hideout && hideout !== tree) return shake([tree]);

    const found = count + 1;
    setCount(found);
    if (found === GOAL) {
      shake(trees);
      running.current = trees.length;
      setEscapes(
        trees.map((from, index) => ({
          id: `${found} ${from.x}`,
          from,
          to: null,
          delay: from === tree ? 0 : 150 + ((index * 5) % trees.length) * 70,
        })),
      );
      return;
    }

    shake([tree]);
    const others = hideouts.filter((other) => other !== tree);
    const to = others[Math.floor(Math.random() * others.length)]!;
    setEscapes([{ id: `${found}`, from: tree, to, delay: 0 }]);
  };

  const settle = ({ id, to }: Escape) => {
    setEscapes((previous) => previous.filter((other) => other.id !== id));
    setHideout(to);
    if (to) shake([to]);
    // Once they're all gone, it starts over.
    else if (--running.current === 0) setCount(0);
  };

  return (
    <div
      className="contents"
      // The trees below replace the front trees in the drawing.
      style={{ '--scene-front': 'none' } as CSSProperties}
    >
      <Stage
        art={
          <>
            {trees.map(({ x, base, parts }) => (
              <g
                key={`${x} ${shakes[x] ?? 0}`}
                className={shakes[x] ? 'animate-shake' : ''}
                style={{ transformOrigin: `${x}px ${base}px` }}
              >
                {parts.map((part) => (
                  <path
                    key={part}
                    d={part}
                  />
                ))}
              </g>
            ))}
            {escapes.map((escape) => (
              <Squirrel
                key={escape.id}
                from={escape.from}
                to={escape.to}
                delay={escape.delay}
                onSettle={() => settle(escape)}
              />
            ))}
            {count > 0 && (
              <text
                key={count}
                x="1085"
                y="109"
                textAnchor="middle"
                className="animate-ticket fill-accent stroke-none text-[48px] font-bold"
                style={{
                  fontFamily: 'var(--display)',
                  transformOrigin: '1085px 92px',
                }}
              >
                {count}
              </text>
            )}
          </>
        }
      >
        {trees.map((tree, index) => (
          <Hotspot
            key={tree.x}
            label={`Shake tree ${index + 1}`}
            aria-disabled={escapes.length > 0}
            box={[
              tree.x - (tree.base - tree.tip) * 0.24,
              tree.tip,
              (tree.base - tree.tip) * 0.48,
              tree.base - tree.tip,
            ]}
            onClick={() => touch(tree)}
          />
        ))}
      </Stage>
      <p
        role="status"
        className="sr-only"
      >
        {count === GOAL && 'Every tree had a squirrel. They all ran off.'}
        {count > 0 &&
          count < GOAL &&
          (escapes.length > 0
            ? 'A squirrel fell out, and it’s running to another tree.'
            : `It’s hiding in tree ${trees.indexOf(hideout!) + 1}.`)}
      </p>
    </div>
  );
}
