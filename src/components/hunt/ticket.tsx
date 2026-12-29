import { Dialog } from '@/components/dialog';

/** The first clue. It names a place, and themes are how you get to places. */
export default function Ticket({ onClose }: { onClose: () => void }) {
  return (
    <Dialog
      label="A ticket"
      onClose={onClose}
      className="pointer-events-auto m-auto w-[min(34rem,calc(100vw-2rem))] animate-ticket overflow-visible bg-transparent text-fg backdrop:bg-bg/80"
    >
      <div className="flex drop-shadow-2xl">
        <div className="flex-1 rounded-l-lg bg-surface p-5 sm:p-7">
          <p className="text-sm text-muted">From Dallas</p>
          <h2 className="mt-2 display-[clamp(1.75rem,7vw,2.5rem)]">
            One ride up.
            <br />
            Pittsburgh.
          </h2>
          <p className="mt-4 max-w-[30ch] text-muted">
            It’s one of the themes on this site. Go find it.
          </p>
          <button
            type="button"
            data-autofocus
            className="mt-6 rounded-theme bg-accent px-5 py-2.5 font-semibold text-on-accent"
            onClick={onClose}
          >
            Keep the ticket
          </button>
        </div>
        <div
          aria-hidden
          className="grid w-16 place-items-center rounded-r-lg border-l-2 border-dashed bg-surface sm:w-20"
        >
          <span className="display-[1.25rem] whitespace-nowrap [writing-mode:vertical-rl]">
            Admit one
          </span>
        </div>
      </div>
    </Dialog>
  );
}
