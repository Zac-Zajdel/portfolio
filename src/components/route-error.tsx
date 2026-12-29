import { useRouter } from '@tanstack/react-router';

/** Shown in place of a page that failed to load. The header and footer stay. */
export function RouteError() {
  const router = useRouter();

  return (
    <div className="mx-auto max-w-6xl px-4 pt-14 sm:px-6 sm:pt-20">
      <h1 className="display-[clamp(2.5rem,7vw,4.5rem)]">
        This page didn’t load
      </h1>
      <p className="mt-5 text-lg text-muted">
        Check your connection, then try again.
      </p>
      <button
        type="button"
        className="mt-8 rounded-theme bg-accent px-5 py-2.5 font-semibold text-on-accent"
        onClick={() => void router.invalidate()}
      >
        Try again
      </button>
    </div>
  );
}
