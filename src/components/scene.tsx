/** The active theme's line drawing. Drawn at 1600 by 420, so it keeps that shape. */
export function Scene({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none aspect-[1600/420] w-full scene opacity-80 ${className}`}
    />
  );
}
