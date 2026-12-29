import type { ReactNode } from 'react';
import { Dialog } from '@/components/dialog';

export const primaryButton =
  'rounded-theme bg-accent px-5 py-2.5 font-semibold text-on-accent';
export const quietButton =
  'rounded-theme border bg-surface px-5 py-2.5 font-semibold hover:border-accent';

type CardProps = {
  title: string;
  /** The words on the button that closes it. */
  done: string;
  onClose: () => void;
  children: ReactNode;
};

/** A clue that drops in over the page. */
export function Card({ title, done, onClose, children }: CardProps) {
  return (
    <Dialog
      label={title}
      onClose={onClose}
      className="pointer-events-auto m-auto w-[min(30rem,calc(100vw-2rem))] animate-ticket rounded-lg bg-surface p-5 text-fg shadow-2xl backdrop:bg-bg/80 sm:p-7"
    >
      <h2 className="display-[clamp(1.5rem,6vw,2rem)]">{title}</h2>
      <div className="mt-3 space-y-4 text-pretty text-muted">{children}</div>
      <button
        type="button"
        data-autofocus
        className={`mt-6 ${primaryButton}`}
        onClick={onClose}
      >
        {done}
      </button>
    </Dialog>
  );
}
