import { Check, Copy } from 'lucide-react';
import { type CSSProperties, type ReactNode, useEffect, useState } from 'react';

const messages = { idle: 'Copy', copied: 'Copied', failed: 'Couldn’t copy' };
type Result = { status: keyof typeof messages; at: number };
const sparks = Array.from({ length: 12 }, (_, index) => index);

type CopyButtonProps = {
  getText: () => string;
  label?: string;
  className?: string;
  /** Shown before the icon. */
  children?: ReactNode;
};

export function CopyButton({
  getText,
  label = 'Copy code',
  className = 'grid size-8 place-items-center rounded-theme',
  children,
}: CopyButtonProps) {
  // A new object on every click restarts both the burst and the timer.
  const [result, setResult] = useState<Result>({ status: 'idle', at: 0 });
  const { status } = result;

  useEffect(() => {
    if (result.status === 'idle') return;
    const timer = setTimeout(() => setResult({ status: 'idle', at: 0 }), 1600);
    return () => clearTimeout(timer);
  }, [result]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(getText());
      setResult({ status: 'copied', at: Date.now() });
    } catch {
      setResult({ status: 'failed', at: Date.now() });
    }
  };

  return (
    <button
      type="button"
      aria-label={label}
      data-status={status}
      className={`relative transition-colors hover:text-accent data-[status=copied]:text-accent ${className}`}
      onClick={copy}
    >
      {children}
      <span className="relative grid size-4 place-items-center">
        {status === 'copied' ? (
          <Check
            className="size-4 animate-pop"
            aria-hidden
          />
        ) : (
          <Copy
            className="size-3.5"
            aria-hidden
          />
        )}

        {status === 'copied' && (
          <span
            key={result.at}
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-1/2"
          >
            <span className="absolute -m-4 size-8 animate-ring rounded-full border-2 border-accent opacity-0" />
            {sparks.map((index) => (
              <span
                key={index}
                className="absolute -m-0.5 size-1 animate-spark rounded-full bg-accent opacity-0 even:bg-accent-2"
                style={
                  {
                    '--angle': `${(index * 360) / sparks.length}deg`,
                    '--reach': index % 2 ? '1.25rem' : '1.75rem',
                  } as CSSProperties
                }
              />
            ))}
          </span>
        )}
      </span>

      <span
        role="status"
        className="pointer-events-none absolute bottom-full left-1/2 mb-1.5 origin-bottom -translate-x-1/2 scale-95 rounded-[min(var(--radius),6px)] bg-fg px-2.5 py-1 font-sans text-xs font-medium whitespace-nowrap text-bg opacity-0 transition duration-100 in-[button:is(:hover,:focus-visible,:not([data-status=idle]))]:scale-100 in-[button:is(:hover,:focus-visible,:not([data-status=idle]))]:opacity-100"
      >
        {messages[status]}
        <span
          aria-hidden
          className="absolute top-full left-1/2 -mt-1 size-2 -translate-x-1/2 rotate-45 bg-fg"
        />
      </span>
    </button>
  );
}
