import {
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import drawing from '@/assets/scenes/tokyo-night.svg?raw';
import { Hotspot, Stage } from '@/components/hunt/stage';
import { lightFireworks } from '@/lib/hunt/fireworks';
import { linesIn, pathsIn } from '@/lib/hunt/paths';
import { prefersStill } from '@/lib/motion';

/** Every window in the city. They're the only upright lines this short. */
const windows = pathsIn(drawing)
  .flatMap(linesIn)
  .filter(({ x1, y1, x2, y2 }) => x1 === x2 && Math.round(y2 - y1) === 7)
  // Mixed up, but the same way every time.
  .map((line, index) => ({ ...line, order: (index * 97) % 211 }))
  .toSorted((a, b) => a.order - b.order)
  .map(({ x1, y1 }) => `M${x1} ${y1}v7`);

const LIT_BY_EACH = 14;
/** How long after the last launch the city starts going dark. */
const QUIET_MS = 3000;
/** Windows go dark slowly at first, then faster and faster. */
const darkEvery = (gone: number) => Math.max(12, 120 * 0.97 ** gone);
const fuji = { left: 850, right: 1150, top: 80 };

/** Tokyo. Click the sky for fireworks, or Mount Fuji for three at once. */
export default function Fireworks() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const show = useRef<ReturnType<typeof lightFireworks>>(null);
  const [city, setCity] = useState({ lit: 0, gone: 0 });

  useEffect(() => {
    if (!canvas.current || prefersStill()) return;
    const lights = lightFireworks(canvas.current);
    show.current = lights;
    return () => lights.stop();
  }, []);

  // Once the sky is quiet, the last window to light up is the first to go dark.
  // Every launch makes a new city, which starts the wait over.
  useEffect(() => {
    if (city.lit === 0) return;
    const timer = setTimeout(
      () => setCity(({ lit, gone }) => ({ lit: lit - 1, gone: gone + 1 })),
      city.gone === 0 ? QUIET_MS : darkEvery(city.gone),
    );
    return () => clearTimeout(timer);
  }, [city]);

  const launch = (x: number, y: number) => {
    const isFuji = x > fuji.left && x < fuji.right && y > fuji.top;
    if (isFuji) {
      show.current?.launch(1000, 62);
      show.current?.launch(880, 105, 260);
      show.current?.launch(1115, 100, 480);
    } else {
      // Clicks near the rooftops still go off up in the sky.
      show.current?.launch(x, y > 170 ? 60 + (y % 80) : Math.max(50, y));
    }
    setCity(({ lit }) => ({
      lit: Math.min(windows.length, lit + LIT_BY_EACH * (isFuji ? 3 : 1)),
      gone: 0,
    }));
  };

  const launchFrom = (event: PointerEvent<HTMLElement>) => {
    const area = event.currentTarget.getBoundingClientRect();
    launch(
      ((event.clientX - area.left) / area.width) * 1600,
      ((event.clientY - area.top) / area.height) * 330,
    );
  };

  return (
    <Stage
      art={
        <path
          d={windows.slice(0, city.lit).join('')}
          fill="none"
          stroke="#e0af68"
          strokeWidth="5"
          strokeLinecap="butt"
        />
      }
    >
      <canvas
        ref={canvas}
        aria-hidden
        className="absolute inset-0 size-full"
      />
      <Hotspot
        label="Set off fireworks"
        box={[0, 0, 1600, 330]}
        className="touch-pan-y select-none"
        onPointerDown={(event) =>
          event.pointerType === 'mouse' &&
          event.button === 0 &&
          launchFrom(event)
        }
        // Safari skips the click when taps come quickly, so don't wait for one.
        onPointerUp={(event) =>
          event.pointerType !== 'mouse' && launchFrom(event)
        }
        onClick={(event: MouseEvent) => {
          // A click without a pointer came from the keyboard.
          if (event.detail === 0) {
            launch(500 + Math.random() * 600, 60 + Math.random() * 60);
          }
        }}
      />
    </Stage>
  );
}
