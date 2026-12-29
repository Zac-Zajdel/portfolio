import { useEffect, useRef } from 'react';

const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$&*()-_+=/[]{};:<>,';
const cell = { width: 12, height: 22 };
const CHANGES_PER_TICK = 0.03;

const pick = <T,>(items: ArrayLike<T>) =>
  items[Math.floor(Math.random() * items.length)]!;

/**
 * A wall of letters that keep changing, in the theme's colors.
 * Inspired by Letter Glitch from React Bits.
 */
export function LetterGlitch({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    const styles = getComputedStyle(canvas);
    const colors = ['--accent', '--accent-2', '--line', '--line'].map((name) =>
      styles.getPropertyValue(name),
    );
    let columns = 0;
    let rows = 0;

    const draw = (column: number, row: number) => {
      const x = column * cell.width;
      const y = row * cell.height;
      context.clearRect(x, y, cell.width, cell.height);
      context.fillStyle = pick(colors);
      context.fillText(pick(letters), x, y);
    };

    const fill = () => {
      const { clientWidth, clientHeight } = canvas;
      const scale = Math.min(devicePixelRatio, 2);
      canvas.width = clientWidth * scale;
      canvas.height = clientHeight * scale;
      context.scale(scale, scale);
      context.font = `16px ${styles.fontFamily}`;
      context.textBaseline = 'top';
      columns = Math.ceil(clientWidth / cell.width);
      rows = Math.ceil(clientHeight / cell.height);
      for (let index = 0; index < columns * rows; index++) {
        draw(index % columns, Math.floor(index / columns));
      }
    };

    const resize = new ResizeObserver(fill);
    resize.observe(canvas);

    const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = setInterval(() => {
      if (isStill || document.hidden) return;
      const changes = columns * rows * CHANGES_PER_TICK;
      for (let index = 0; index < changes; index++) {
        draw(
          Math.floor(Math.random() * columns),
          Math.floor(Math.random() * rows),
        );
      }
    }, 80);

    return () => {
      resize.disconnect();
      clearInterval(timer);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={className}
    />
  );
}
