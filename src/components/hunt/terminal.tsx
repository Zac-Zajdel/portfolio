import { X } from 'lucide-react';
import { type KeyboardEvent, lazy, Suspense, useRef, useState } from 'react';
import { Dialog } from '@/components/dialog';
import { Meltdown } from '@/components/hunt/meltdown';
import { finalCommand } from '@/lib/hunt/credits';
import { directions } from '@/lib/hunt/guide';
import { markFound, resetHunt, useHunt } from '@/lib/hunt/progress';
import { riddle } from '@/lib/hunt/riddle';
import { reboot, run } from '@/lib/hunt/shell';
import { prefersStill } from '@/lib/motion';
import { DEFAULT, saveTheme, secretTheme } from '@/lib/themes';

const Ending = lazy(() => import('@/components/hunt/ending'));

type Entry = {
  id: number;
  prompt?: string;
  input?: string;
  lines: string[];
  /** Seconds before it shows up. */
  delay?: number;
};

/** A terminal with a few working commands, and the riddle that ends the hunt. */
export default function Terminal({ onClose }: { onClose: () => void }) {
  const { found } = useHunt();
  const greeting =
    found.includes('film') && !found.includes('riddle')
      ? `You stayed for the credits. Type ${finalCommand}`
      : 'Type help to see what works here.';
  const [entries, setEntries] = useState<Entry[]>(() => [
    { id: 0, lines: [greeting] },
  ]);
  const [input, setInput] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [isMelting, setIsMelting] = useState(false);
  const hintsUsed = useRef(0);
  const typed = useRef<string[]>([]);
  const recalled = useRef(0);
  const field = useRef<HTMLInputElement>(null);

  const prompt = isPlaying ? 'answer:' : 'visitor:~$';
  const promptDelay = entries.at(-1)?.delay ?? 0;

  const close = () => {
    if (isFinished) saveTheme(secretTheme.id);
    onClose();
  };

  const print = (lines: string[]) =>
    setEntries((previous) => [
      ...previous,
      { id: (previous.at(-1)?.id ?? 0) + 1, prompt, input, lines },
    ]);

  const restart = () => {
    setIsMelting(false);
    setInput('');
    setEntries((previous) => {
      const next = (previous.at(-1)?.id ?? 0) + 1;
      return [...reboot, greeting].map((line, index) => ({
        id: next + index,
        lines: [line],
        delay: 0.3 + index * 0.55,
      }));
    });
  };

  const answer = () => {
    const guess = input.trim().toLowerCase();

    if (riddle.answer.test(guess)) {
      markFound('riddle');
      setIsFinished(true);
    } else if (guess === 'exit' || guess === 'quit') {
      setIsPlaying(false);
      print([`Come back any time with ${finalCommand}`]);
    } else if (guess === 'hint') {
      print([riddle.hints[hintsUsed.current]!]);
      const last = riddle.hints.length - 1;
      hintsUsed.current = Math.min(hintsUsed.current + 1, last);
    } else {
      print(['Not quite. Type hint if you’re stuck.']);
    }
  };

  const command = () => {
    const { lines = [], action } = run(input);
    if (action === 'exit') return onClose();
    if (action === 'clear') return setEntries([]);
    if (action === 'reset') {
      resetHunt();
      saveTheme(DEFAULT);
      return onClose();
    }
    if (action === 'meltdown') {
      if (prefersStill()) return restart();
      print([]);
      // On phones, the keyboard would hide half of it.
      if (matchMedia('(pointer: coarse)').matches) field.current?.blur();
      return setIsMelting(true);
    }
    if (typeof action === 'object') saveTheme(action.theme);
    if (action !== 'riddle') return print(lines);
    if (!found.includes('film')) {
      return print(['Nothing has played yet.', directions(found)]);
    }

    setIsPlaying(true);
    print([riddle.question, 'Type your answer, or hint if you’re stuck.']);
  };

  const submit = () => {
    if (isMelting) return;
    if (input.trim()) typed.current.push(input);
    recalled.current = typed.current.length;
    setInput('');
    if (isPlaying) answer();
    else command();
  };

  // Up and down bring back what was typed before.
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const { length } = typed.current;
    recalled.current = Math.min(length, Math.max(0, recalled.current + step));
    setInput(typed.current[recalled.current] ?? '');
  };

  return (
    <Dialog
      label="Terminal"
      cover
      onClose={close}
      className="pointer-events-auto m-0 h-dvh max-h-none w-full max-w-none bg-bg text-fg"
    >
      {isFinished ? (
        <Suspense>
          <Ending onClose={close} />
        </Suspense>
      ) : (
        <div className="relative flex h-full flex-col overflow-hidden font-mono text-base">
          {isMelting && (
            <Meltdown
              lines={[
                'visitor@zaczajdel.com',
                '',
                ...entries.flatMap((entry) => [
                  ...(entry.prompt ? [`${entry.prompt} ${entry.input}`] : []),
                  ...entry.lines,
                ]),
              ]}
              onEnd={restart}
            />
          )}
          <div className="flex items-center justify-between border-b px-4 py-2 sm:px-6">
            <h2>visitor@zaczajdel.com</h2>
            <button
              type="button"
              aria-label="Close the terminal"
              className="grid size-10 place-items-center rounded-theme hover:text-accent"
              onClick={onClose}
            >
              <X
                className="size-4"
                aria-hidden
              />
            </button>
          </div>

          {/* Reversed, so the newest line stays in view without any scripting. */}
          <div className="relative flex flex-1 flex-col-reverse overflow-y-auto px-4 py-4 sm:px-6">
            <div className="mb-auto space-y-3">
              <div
                role="log"
                className="space-y-3 pointer-fine:relative pointer-fine:z-1"
              >
                {entries.map((entry) => (
                  <div
                    key={entry.id}
                    className={`wrap-break-word whitespace-pre-wrap ${entry.delay ? 'animate-appear' : ''}`}
                    style={{ animationDelay: `${entry.delay ?? 0}s` }}
                  >
                    {entry.prompt && (
                      <p>
                        <span className="text-accent">{entry.prompt}</span>{' '}
                        {entry.input}
                      </p>
                    )}
                    <p className="text-muted">{entry.lines.join('\n')}</p>
                  </div>
                ))}
              </div>
              <form
                // After a reboot, it waits for the last line.
                className={`flex gap-2 ${promptDelay ? 'animate-appear' : ''}`}
                style={{ animationDelay: `${promptDelay}s` }}
                onSubmit={(event) => {
                  event.preventDefault();
                  submit();
                }}
              >
                {/* Covers the terminal, so a tap anywhere goes to the input. */}
                <label
                  htmlFor="command"
                  className="text-accent after:absolute after:inset-0"
                >
                  {prompt}
                </label>
                <input
                  ref={field}
                  id="command"
                  data-autofocus
                  autoCapitalize="off"
                  autoComplete="off"
                  autoCorrect="off"
                  enterKeyHint="send"
                  spellCheck={false}
                  placeholder={entries.length > 1 ? undefined : 'Tap to type'}
                  className="relative min-w-0 flex-1 bg-transparent caret-accent outline-none placeholder:text-transparent pointer-coarse:placeholder:text-muted"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={onKeyDown}
                />
              </form>
            </div>
          </div>
        </div>
      )}
    </Dialog>
  );
}
