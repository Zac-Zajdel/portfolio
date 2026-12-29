import {
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useRef,
} from 'react';
import { Hotspot, Stage } from '@/components/hunt/stage';
import { bands, levels, lightSky } from '@/lib/hunt/aurora';
import { prefersStill } from '@/lib/hunt/paths';

/** Nord names these two of its own aurora colors. */
const colors = ['#b48ead', '#a3be8c'];

const isElement = (path: SVGPathElement | null) => path !== null;

/** How far across the drawing a pointer is. */
function xOf(event: PointerEvent<HTMLElement>) {
  const area = event.currentTarget.getBoundingClientRect();
  return ((event.clientX - area.left) / area.width) * 1600;
}

/** The northern lights. They follow a pointer, and ripple when tapped. */
export default function Aurora() {
  const rays = useRef<(SVGPathElement | null)[]>([]);
  const edges = useRef<(SVGPathElement | null)[]>([]);
  const glows = useRef<(SVGPathElement | null)[]>([]);
  const sky = useRef<ReturnType<typeof lightSky>>(null);

  useEffect(() => {
    if (prefersStill()) return;
    const lights = lightSky({
      rays: rays.current.filter(isElement),
      edges: edges.current.filter(isElement),
      glows: glows.current.filter(isElement),
    });
    sky.current = lights;
    return () => lights.stop();
  }, []);

  const letGo = () => sky.current?.reach(null);

  return (
    <div
      className="contents"
      // The lights below replace the lights in the drawing.
      style={{ '--scene-front': 'none' } as CSSProperties}
    >
      <Stage
        art={bands.map((band, index) => (
          <g
            key={band.edge}
            fill="none"
          >
            <path
              ref={(element) => {
                rays.current[index] = element;
              }}
              d={band.rays}
              strokeOpacity="0.5"
              strokeWidth="1.5"
            />
            {levels.map((opacity, level) => (
              <path
                key={opacity}
                ref={(element) => {
                  glows.current[index * levels.length + level] = element;
                }}
                stroke={colors[index]}
                strokeOpacity={opacity}
                strokeWidth={3 + level}
              />
            ))}
            <path
              ref={(element) => {
                edges.current[index] = element;
              }}
              d={band.edge}
            />
          </g>
        ))}
      >
        <Hotspot
          label="Ripple the northern lights"
          box={[0, 0, 1600, 185]}
          className="touch-pan-y select-none"
          onPointerMove={(event) => sky.current?.reach(xOf(event))}
          onPointerDown={(event) => {
            sky.current?.reach(xOf(event));
            sky.current?.ripple(xOf(event));
          }}
          onPointerUp={(event) => event.pointerType !== 'mouse' && letGo()}
          onPointerCancel={letGo}
          onPointerLeave={letGo}
          onClick={(event: MouseEvent) => {
            // A click without a pointer came from the keyboard.
            if (event.detail === 0) sky.current?.ripple(800);
          }}
        />
      </Stage>
    </div>
  );
}
