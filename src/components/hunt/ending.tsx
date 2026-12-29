import { useEffect, useRef } from 'react';
import { primaryButton } from '@/components/hunt/card';
import { LetterGlitch } from '@/components/hunt/letter-glitch';
import { secretTheme } from '@/lib/themes';

/** The end of the hunt, already in the prize's colors. */
export default function Ending({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);

  // Phone browsers show the page behind this around their toolbars, and the
  // theme doesn't change until the ending closes.
  useEffect(() => {
    if (!ref.current) return;
    const { style } = document.documentElement;
    style.backgroundColor = getComputedStyle(ref.current).backgroundColor;
    return () => {
      style.backgroundColor = '';
    };
  }, []);

  return (
    <div
      ref={ref}
      data-theme={secretTheme.id}
      className="relative h-full bg-bg text-fg"
    >
      <LetterGlitch className="absolute inset-0 size-full font-mono opacity-50" />
      <div className="@container absolute inset-0 overflow-y-auto">
        <div className="mx-auto grid min-h-full max-w-xl grid-cols-1 items-center p-4">
          <div className="animate-ticket rounded-theme border-2 border-accent bg-bg p-6 text-center shadow-2xl sm:p-10">
            <h2 className="display-[clamp(1.5rem,8.5cqw,3.25rem)] text-accent">
              Congratulations!
            </h2>
            <p className="mt-4 text-lg text-pretty">
              You rode the incline, played the guitar, stayed through the
              credits, and solved the riddle. That’s the whole hunt.
            </p>
            <p className="mt-4 text-pretty text-muted">
              Your prize is a secret theme called{' '}
              <strong className="font-semibold text-fg">
                {secretTheme.label}
              </strong>
              . It’s on now, and you’ll find it in the theme menu from here on.
            </p>
            <button
              type="button"
              data-autofocus
              className={`mt-8 ${primaryButton}`}
              onClick={onClose}
            >
              Go touch grass
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
