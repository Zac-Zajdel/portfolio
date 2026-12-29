import { useFormatForDisplay, useHotkey } from '@tanstack/react-hotkeys';
import { Link, useHydrated } from '@tanstack/react-router';
import { Search, SwatchBook } from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import { site } from '@/lib/site';

// Neither dialog is needed until someone opens it.
const SearchDialog = lazy(() => import('@/components/search-dialog'));
const ThemePicker = lazy(() => import('@/components/theme-picker'));

const searchHotkey = 'Mod+K';

const navLink =
  'px-3 py-2 text-muted transition-colors hover:text-fg data-[status=active]:text-fg data-[status=active]:underline data-[status=active]:decoration-accent data-[status=active]:decoration-2 data-[status=active]:underline-offset-8';
const button =
  'flex h-10 items-center gap-2 rounded-theme border bg-surface px-3 text-sm transition-colors hover:border-accent';

export function SiteHeader() {
  const [open, setOpen] = useState<'search' | 'theme' | null>(null);
  const close = () => setOpen(null);

  const formatHotkey = useFormatForDisplay();
  const hydrated = useHydrated();

  // Off while a dialog is open, so it can't close the theme picker mid-preview.
  useHotkey(searchHotkey, () => setOpen('search'), { enabled: open === null });

  return (
    <header className="border-b">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
        <Link
          to="/"
          aria-label={`${site.name}, home`}
          className="mr-auto flex items-center gap-2.5 font-semibold"
        >
          <Logo />
          <span className="hidden sm:inline">{site.name}</span>
        </Link>

        <nav
          aria-label="Main"
          className="flex text-sm font-medium sm:mr-3"
        >
          <Link
            to="/blogs"
            className={navLink}
          >
            Blog
          </Link>
          <Link
            to="/about"
            className={navLink}
          >
            About
          </Link>
        </nav>

        <button
          type="button"
          className={button}
          onClick={() => setOpen('search')}
        >
          <Search
            className="size-4"
            aria-hidden
          />
          <span className="sr-only">Search</span>
          {/* Pages are built ahead of time, so the server can't know whether the
              visitor is on a Mac. Hold the space until the browser says. */}
          <kbd
            className={`hidden font-sans text-xs text-muted sm:inline ${hydrated ? '' : 'invisible'}`}
          >
            {hydrated ? formatHotkey(searchHotkey) : '⌘K'}
          </kbd>
        </button>
        <button
          type="button"
          className={button}
          onClick={() => setOpen('theme')}
        >
          <SwatchBook
            className="size-4 text-accent"
            aria-hidden
          />
          <span className="sr-only">Change theme</span>
          <span className="hidden theme-name sm:inline" />
        </button>
      </div>

      <Suspense>
        {open === 'search' && <SearchDialog onClose={close} />}
        {open === 'theme' && <ThemePicker onClose={close} />}
      </Suspense>
    </header>
  );
}

function Logo() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-7"
      aria-hidden
    >
      <path
        d="M1.5 1.5h21v21h-21z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M8 7l4 2.7L8 17h9l-4-2.7L17 7z"
        className="fill-accent"
      />
    </svg>
  );
}
