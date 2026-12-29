import { X } from 'lucide-react';
import { useState } from 'react';
import { Dialog } from '@/components/dialog';
import { Scene } from '@/components/scene';
import { site } from '@/lib/site';
import {
  AUTO,
  previewTheme,
  resolveTheme,
  savedTheme,
  saveTheme,
  type ThemeChoice,
  themes,
} from '@/lib/themes';

const options: { id: ThemeChoice; label: string; note: string }[] = [
  ...themes,
  {
    id: 'auto',
    label: 'Match my system',
    note: 'Dallas in light mode, Pittsburgh in dark mode.',
  },
];

/**
 * Moving through the list tries each theme on the whole page.
 * Enter or the button keeps it. Escape puts the old one back.
 */
export default function ThemePicker({ onClose }: { onClose: () => void }) {
  const [choice, setChoice] = useState(savedTheme);
  const selected = options.find((option) => option.id === choice);

  const cancel = () => {
    previewTheme(savedTheme());
    onClose();
  };

  return (
    <Dialog
      label="Choose a theme"
      cover
      onClose={cancel}
      className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-bg text-fg"
    >
      <form
        className="mx-auto grid min-h-full max-w-6xl grid-rows-[auto_minmax(min-content,1fr)_auto_auto] gap-x-8 gap-y-3 px-4 py-3 sm:px-6 md:grid-cols-2 md:grid-rows-[auto_1fr_auto] md:gap-y-5 md:py-6 md:tall:grid-cols-[minmax(16rem,22rem)_1fr] md:tall:grid-rows-[auto_max-content_auto] md:tall:content-start md:tall:gap-x-12 md:tall:gap-y-8 md:tall:py-8"
        onSubmit={(event) => {
          event.preventDefault();
          saveTheme(choice);
          onClose();
        }}
      >
        <div className="flex items-center justify-between md:col-span-2">
          <h2 className="display-[1.75rem]">Choose a theme</h2>
          <button
            type="button"
            aria-label="Close without changing the theme"
            className="grid size-10 place-items-center rounded-theme border bg-surface hover:border-accent"
            onClick={cancel}
          >
            <X
              className="size-4"
              aria-hidden
            />
          </button>
        </div>

        {/* contain-size keeps the list in charge of the height they share. */}
        <figure
          data-theme={resolveTheme(choice)}
          className="flex flex-col overflow-hidden rounded-theme border-2 border-accent bg-bg text-fg md:order-1 md:contain-size"
        >
          <ThemePreview />
          <figcaption
            aria-live="polite"
            className="flex min-h-14 items-center border-t-2 border-accent bg-surface px-4 py-2 text-sm font-medium text-pretty md:min-h-20 md:px-6 md:tall:min-h-24 md:tall:text-lg"
          >
            {selected?.note}
          </figcaption>
        </figure>

        <fieldset className="grid auto-rows-fr grid-cols-2 gap-2 md:tall:block compact:gap-1.5">
          <legend className="sr-only">Theme</legend>
          {options.map((option) => (
            <label
              key={option.id}
              data-theme={option.id === 'auto' ? undefined : option.id}
              className="flex min-h-10 items-center gap-3 rounded-theme border bg-bg px-3 text-fg has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-2 has-focus-visible:outline-accent md:tall:rounded-none md:tall:border-0 md:tall:border-b md:tall:border-current/20 md:tall:bg-transparent md:tall:py-2 md:tall:pr-0 md:tall:text-inherit compact:min-h-9"
            >
              <input
                type="radio"
                name="theme"
                value={option.id}
                checked={option.id === choice}
                data-autofocus={option.id === choice || undefined}
                className="sr-only"
                onChange={() => {
                  setChoice(option.id);
                  previewTheme(option.id);
                }}
              />
              <span className="py-0.5 display-[1rem] md:tall:display-[1.375rem]">
                {option.label}
              </span>
              <Swatches choice={option.id} />
            </label>
          ))}
        </fieldset>

        <div className="sticky bottom-0 -mb-3 flex items-center gap-4 bg-bg pb-3 md:static md:order-2 md:col-span-2 md:mb-0 md:pb-0">
          <button
            type="submit"
            className="rounded-theme bg-accent px-5 py-2.5 font-semibold text-on-accent"
          >
            Use this theme
          </button>
          <p className="hidden text-sm text-muted md:pointer-fine:block">
            Arrow keys to browse, Enter to keep, Escape to go back
          </p>
        </div>
      </form>
    </Dialog>
  );
}

function Swatches({ choice }: { choice: ThemeChoice }) {
  const shown = choice === 'auto' ? [AUTO.light, AUTO.dark] : [choice];
  return (
    <span
      className="mr-3 ml-auto hidden overflow-hidden rounded-full border border-line md:tall:flex"
      aria-hidden
    >
      {shown.map((theme) => (
        <span
          key={theme}
          data-theme={theme}
          className="flex"
        >
          <span className="size-4 bg-bg" />
          <span className="size-4 bg-accent" />
          {choice !== 'auto' && <span className="size-4 bg-accent-2" />}
        </span>
      ))}
    </span>
  );
}

/** A small version of the home page, drawn with the theme's real values. */
function ThemePreview() {
  return (
    <div
      aria-hidden
      className="flex min-h-0 flex-1 flex-col justify-between gap-1.5 overflow-hidden"
    >
      <div className="hidden items-center gap-3 border-b px-4 py-2 text-xs md:flex md:px-6 md:tall:py-3">
        <span className="mr-auto font-semibold">{site.name}</span>
        <span className="text-muted">Blog</span>
        <span className="text-muted">About</span>
      </div>
      <div className="px-4 max-md:pt-3 md:px-6">
        <p className="display-[1.5rem] md:display-[2.5rem] md:tall:display-[4rem]">
          {site.name}
        </p>
        <p className="mt-1 text-xs text-muted md:tall:mt-3 md:tall:text-base compact:hidden">
          {site.role}
        </p>
        <p className="mt-4 hidden font-mono text-sm lg:tall:block">
          <span className="text-accent">const</span>{' '}
          <span className="text-accent-2">zac</span> = {'{ '}
          city: <span className="text-accent-2">&apos;Dallas&apos;</span>
          {' }'}
        </p>
      </div>
      <Scene className="compact:h-16" />
    </div>
  );
}
