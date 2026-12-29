import type { ComponentProps, ReactNode } from 'react';

// Lines up with the drawing, which is cropped rather than shrunk on phones.
const fit =
  'absolute bottom-0 left-(--scene-x) aspect-[1600/420] w-full min-w-[49.524rem] -translate-x-(--scene-x)';

type StageProps = {
  /** SVG drawn over the scene, in its 1600 by 420 units. */
  art?: ReactNode;
  /** Hotspots. */
  children?: ReactNode;
};

/** The active theme's drawing, with room for moving parts and buttons on top. */
export function Stage({ art, children }: StageProps) {
  return (
    <>
      <div
        aria-hidden
        className="absolute inset-0 opacity-80"
      >
        <div className="absolute inset-0 scene" />
        {art && (
          <svg
            viewBox="0 0 1600 420"
            className={`${fit} fill-bg stroke-accent`}
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            {art}
          </svg>
        )}
      </div>
      <div className={fit}>{children}</div>
    </>
  );
}

type HotspotProps = ComponentProps<'button'> & {
  label: string;
  /** Left, top, width and height in the drawing's units. */
  box: readonly [number, number, number, number];
};

/** A button over part of the drawing. */
export function Hotspot({
  label,
  box: [left, top, width, height],
  className = '',
  ...props
}: HotspotProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className={`pointer-events-auto absolute ${className}`}
      style={{
        left: `${left / 16}%`,
        top: `${top / 4.2}%`,
        width: `${width / 16}%`,
        height: `${height / 4.2}%`,
      }}
      {...props}
    />
  );
}
