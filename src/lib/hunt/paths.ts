/** Every path in an SVG file, so a drawing only has to be written down once. */
export const pathsIn = (svg: string) =>
  Array.from(svg.matchAll(/<path[^>]* d="([^"]+)"/g), ([, d]) => d!);

/** Every straight line in a path, as start and end points. */
export const linesIn = (path: string) =>
  Array.from(
    path.matchAll(/M([-\d.]+) ([-\d.]+)L([-\d.]+) ([-\d.]+)/g),
    ([, x1, y1, x2, y2]) => ({
      x1: Number(x1),
      y1: Number(y1),
      x2: Number(x2),
      y2: Number(y2),
    }),
  );

export const prefersStill = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches;
