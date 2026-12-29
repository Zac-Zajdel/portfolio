import { RotateCcw, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { Dialog } from '@/components/dialog';
import { Scene } from '@/components/scene';
import { directions } from '@/lib/hunt/guide';
import { resetHunt, useHunt } from '@/lib/hunt/progress';
import { site } from '@/lib/site';
import {
  AUTO,
  DEFAULT,
  resolveTheme,
  savedTheme,
  saveTheme,
  secretTheme,
  type ThemeChoice,
  themes,
} from '@/lib/themes';

type Option = { id: ThemeChoice; label: string; note: string };

const auto: Option = {
  id: 'auto',
  label: 'Match my system',
  note: 'Dallas in light mode, Pittsburgh in dark mode.',
};
const options: Option[] = [...themes, auto];
const allOptions: Option[] = [...themes, secretTheme, auto];

const headerButton =
  'h-10 shrink-0 rounded-theme border bg-surface hover:border-accent';

/** Clicking a theme saves it and closes the picker. Arrow keys try them first. */
export default function ThemePicker({ onClose }: { onClose: () => void }) {
  const [choice, setChoice] = useState(savedTheme);
  // Browsers also send a click when an arrow key moves the choice.
  const isArrowDown = useRef(false);
  const { found } = useHunt();
  const hasStarted = found.includes('ticket');
  const shown = found.includes('riddle') ? allOptions : options;
  const selected = allOptions.find((option) => option.id === choice);

  return (
    <Dialog
      label="Choose a theme"
      cover
      onClose={onClose}
      className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-bg text-fg"
    >
      <div className="mx-auto grid min-h-full max-w-6xl grid-rows-[auto_minmax(min-content,1fr)_auto] gap-x-8 gap-y-3 px-4 py-3 sm:px-6 md:grid-cols-2 md:grid-rows-[auto_1fr] md:gap-y-5 md:py-6 md:tall:grid-cols-[minmax(16rem,22rem)_1fr] md:tall:grid-rows-[auto_max-content] md:tall:content-start md:tall:gap-x-12 md:tall:gap-y-8 md:tall:py-8 compact:gap-y-2">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <h2 className="mr-auto display-[1.75rem]">Choose a theme</h2>
            {found.length > 0 && (
              <button
                type="button"
                className={`${headerButton} flex items-center gap-2 px-3 text-sm font-medium`}
                onClick={() => {
                  resetHunt();
                  saveTheme(DEFAULT);
                  onClose();
                }}
              >
                <RotateCcw
                  className="size-4"
                  aria-hidden
                />
                <span className="max-md:sr-only">Start over</span>
              </button>
            )}
            <button
              type="button"
              aria-label="Close"
              className={`${headerButton} grid w-10 place-items-center`}
              onClick={onClose}
            >
              <X
                className="size-4"
                aria-hidden
              />
            </button>
          </div>
          <p className="mt-1 text-sm text-pretty text-muted md:text-base">
            {!hasStarted && 'There’s a hunt hidden in the home page drawings. '}
            {directions(found)}
          </p>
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
          {shown.map((option) => (
            <label
              key={option.id}
              data-theme={option.id === 'auto' ? undefined : option.id}
              className="relative flex min-h-10 items-center gap-3 rounded-lg border bg-bg px-3 text-fg has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-2 has-focus-visible:outline-accent md:tall:border-0 md:tall:bg-transparent md:tall:py-2 md:tall:pr-0 md:tall:text-inherit compact:min-h-9"
            >
              <input
                type="radio"
                name="theme"
                value={option.id}
                checked={option.id === choice}
                data-autofocus={option.id === choice || undefined}
                // Covers the whole option, so every click lands on it.
                className="absolute inset-0 cursor-pointer appearance-none opacity-0"
                onPointerDown={() => {
                  isArrowDown.current = false;
                }}
                onClick={() => {
                  if (!isArrowDown.current) onClose();
                }}
                onKeyDown={(event) => {
                  isArrowDown.current = event.key.startsWith('Arrow');
                  if (event.key === 'Enter') onClose();
                }}
                onKeyUp={() => {
                  isArrowDown.current = false;
                }}
                onChange={() => {
                  setChoice(option.id);
                  saveTheme(option.id);
                }}
              />
              <span className="py-0.5 display-[1rem] md:tall:display-[1.375rem]">
                {option.label}
              </span>
              {option.id === DEFAULT && !hasStarted && (
                <span className="absolute -top-2 right-2 rounded-full bg-accent px-2 text-xs font-semibold text-on-accent ring-1 ring-on-accent md:tall:static">
                  Start here
                </span>
              )}
              <Swatches choice={option.id} />
            </label>
          ))}
        </fieldset>

        <p className="hidden text-sm text-muted md:order-2 md:col-span-2 md:pointer-fine:block">
          Arrow keys to try them, Enter to close
        </p>
      </div>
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
        <p className="mt-1 text-xs text-muted md:tall:mt-3 md:tall:text-base">
          {site.role}
        </p>
        <p className="mt-4 hidden font-mono text-sm lg:tall:block">
          <span className="text-accent">const</span>{' '}
          <span className="text-accent-2">zac</span> = {'{ '}
          city: <span className="text-accent-2">&apos;Dallas&apos;</span>
          {' }'}
        </p>
      </div>
      <Scene className="compact:h-14" />
    </div>
  );
}
