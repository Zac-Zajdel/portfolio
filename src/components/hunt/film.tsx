import { Pause, Play } from 'lucide-react';
import { type RefObject, useEffect, useRef, useState } from 'react';
import { CopyButton } from '@/components/copy-button';
import { Dialog } from '@/components/dialog';
import { primaryButton, quietButton } from '@/components/hunt/card';
import { credits, finalCommand } from '@/lib/hunt/credits';
import { markFound } from '@/lib/hunt/progress';

type Scene = '3' | '2' | '1' | 'credits' | 'end';

const NUMBER = 1200;
const COUNTDOWN = NUMBER * 3;
const ROLL_SPEED = 0.06; // pixels per millisecond

function sceneAt(time: number): Scene {
  if (time < NUMBER) return '3';
  if (time < NUMBER * 2) return '2';
  return time < COUNTDOWN ? '1' : 'credits';
}

const prefersStill = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A film countdown, then the credits, then where to go next. */
export default function Film({ onClose }: { onClose: () => void }) {
  const [isStill] = useState(prefersStill);
  const [scene, setScene] = useState<Scene>(isStill ? 'end' : '3');
  const [isPaused, setIsPaused] = useState(false);
  const time = useRef(0);
  const wipe = useRef<HTMLDivElement>(null);
  const roll = useRef<HTMLDivElement>(null);

  const isEnd = scene === 'end';

  useEffect(() => {
    if (isEnd) markFound('film');
  }, [isEnd]);

  useEffect(() => {
    if (isPaused || isEnd) return;
    let previous = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      // A hidden tab stops drawing, so don't jump ahead when it comes back.
      time.current += Math.min(now - previous, 100);
      previous = now;

      const turn = (time.current % NUMBER) / NUMBER;
      wipe.current?.style.setProperty('--turn', `${turn * 360}deg`);

      const rolled = (time.current - COUNTDOWN) * ROLL_SPEED;
      let next = sceneAt(time.current);
      if (roll.current) {
        roll.current.style.transform = `translateY(${-rolled}px)`;
        const { offsetHeight, parentElement } = roll.current;
        const screen = parentElement?.offsetHeight ?? 0;
        if (rolled > offsetHeight + screen) next = 'end';
      }
      setScene(next);
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [isPaused, isEnd]);

  const replay = () => {
    time.current = 0;
    setIsPaused(false);
    setScene('3');
  };

  return (
    <Dialog
      label="The movie"
      cover
      onClose={onClose}
      className="pointer-events-auto m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-bg text-fg"
    >
      {isEnd ? (
        <div className="mx-auto flex min-h-full max-w-xl flex-col items-center justify-center gap-6 px-4 py-10 text-center">
          {isStill && <Credits />}
          <h2 className="display-[clamp(2.25rem,9vw,3.5rem)]">The end?</h2>
          <p className="text-lg text-pretty text-muted">
            Not quite. There’s one more scene after the credits. Find the old
            green screen, and type this:
          </p>
          <CopyButton
            getText={() => finalCommand}
            label={`Copy ${finalCommand}`}
            className="flex items-center gap-3 rounded-theme border bg-surface px-5 py-3 font-mono text-lg text-accent-2"
          >
            {finalCommand}
          </CopyButton>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              data-autofocus
              className={primaryButton}
              onClick={onClose}
            >
              Go find it
            </button>
            {!isStill && (
              <button
                type="button"
                className={quietButton}
                onClick={replay}
              >
                Watch it again
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="flex h-full flex-col">
          <div className="relative grid flex-1 place-items-center overflow-hidden">
            {scene === 'credits' && (
              <div
                ref={roll}
                className="absolute inset-x-0 top-full px-4 text-center"
              >
                <Credits />
              </div>
            )}
            {scene !== 'credits' && (
              <Countdown
                number={scene}
                wipe={wipe}
              />
            )}
          </div>

          <div className="flex justify-center gap-3 p-4">
            <button
              type="button"
              data-autofocus
              className={`flex items-center gap-2 ${quietButton}`}
              onClick={() => setIsPaused(!isPaused)}
            >
              {isPaused ? (
                <Play
                  className="size-4"
                  aria-hidden
                />
              ) : (
                <Pause
                  className="size-4"
                  aria-hidden
                />
              )}
              {isPaused ? 'Play' : 'Pause'}
            </button>
            <button
              type="button"
              className={quietButton}
              onClick={() => setScene('end')}
            >
              Skip to the end
            </button>
          </div>
        </div>
      )}
    </Dialog>
  );
}

type CountdownProps = {
  number: string;
  wipe: RefObject<HTMLDivElement | null>;
};

function Countdown({ number, wipe }: CountdownProps) {
  return (
    <div
      aria-hidden
      className="contents"
    >
      <div
        ref={wipe}
        className="absolute inset-0 bg-[conic-gradient(var(--surface)_var(--turn,0deg),transparent_0)]"
      />
      <div className="absolute inset-x-0 top-1/2 h-px bg-line" />
      <div className="absolute inset-y-0 left-1/2 w-px bg-line" />
      <div className="relative grid size-[min(70vw,50vh)] place-items-center rounded-full border-4 border-accent">
        <div className="absolute inset-3 rounded-full border-2 border-accent" />
        <span className="display-[min(36vw,28vh)]">{number}</span>
      </div>
    </div>
  );
}

function Credits() {
  return (
    <div className="space-y-14">
      {credits.map(({ role, lines }) => (
        <div key={lines[0]}>
          {role && <p className="text-muted">{role}</p>}
          {lines.map((line) => (
            <p
              key={line}
              className="mt-1 display-[clamp(1.25rem,5vw,1.875rem)]"
            >
              {line}
            </p>
          ))}
        </div>
      ))}
    </div>
  );
}
