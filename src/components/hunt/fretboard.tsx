import {
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Card } from '@/components/hunt/card';
import { FourNotes } from '@/components/hunt/four-notes';
import { Hotspot, Stage } from '@/components/hunt/stage';
import {
  FRETS,
  fretX,
  isSameNote,
  type Note,
  noteAt,
  noteName,
  pluck,
  resumeSound,
  STRINGS,
  stringY,
  tune,
} from '@/lib/hunt/guitar';
import { markFound, useHunt } from '@/lib/hunt/progress';

const board = { top: 172, height: 212 };

/** How many of the tune's notes the last few plucks have got right. */
function countMatches(heard: Note[]) {
  for (let count = tune.length; count > 0; count--) {
    const recent = heard.slice(-count);
    if (
      recent.length === count &&
      recent.every((note, index) => isSameNote(note, tune[index]))
    ) {
      return count;
    }
  }
  return 0;
}

type Pluck = { id: number; note: Note };

/** A guitar you can play. The right four notes turn the lights down. */
export default function Fretboard() {
  const { found } = useHunt();
  const [plucks, setPlucks] = useState<Pluck[]>([]);
  const [matched, setMatched] = useState(0);
  const [cursor, setCursor] = useState<Note | null>(null);
  const [card, setCard] = useState<'notes' | 'lights' | null>(null);
  const heard = useRef<Note[]>([]);
  const isTouch = useRef(false);
  const strummed = useRef(-1);

  // Anyone can play, but the tune only counts for people who were given it.
  const hasNotes = found.includes('notes');
  const isDone = hasNotes && matched === tune.length;
  const last = plucks.at(-1);

  // Let the last note ring before the lights go down.
  useEffect(() => {
    if (!isDone) return;
    const timer = setTimeout(() => {
      markFound('tune');
      setMatched(0);
      setCard('lights');
    }, 600);
    return () => clearTimeout(timer);
  }, [isDone]);

  const play = (note: Note) => {
    pluck(note);
    heard.current = [...heard.current, note].slice(-tune.length);
    setMatched(countMatches(heard.current));
    setPlucks((previous) => [
      ...previous.slice(-5),
      { id: (previous.at(-1)?.id ?? 0) + 1, note },
    ]);
  };

  const noteUnder = (event: PointerEvent<HTMLElement>) => {
    const area = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - area.left) / area.width) * 1600;
    const y =
      board.top + ((event.clientY - area.top) / area.height) * board.height;
    const note = noteAt(x, y);

    // Strings are thinner than a fingertip. A tap that lands between two of
    // them counts as the one the tune needs.
    const next = hasNotes ? tune[matched] : undefined;
    const isNearMiss =
      event.pointerType !== 'mouse' &&
      next?.fret === note.fret &&
      Math.abs(stringY[next.string]! - y) < 24;
    return isNearMiss ? next : note;
  };

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    isTouch.current = event.pointerType !== 'mouse';
    setCursor(null);
    if (isTouch.current || event.button !== 0) return;
    const note = noteUnder(event);
    strummed.current = note.string;
    play(note);
  };

  // Dragging across the strings strums them.
  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse' || event.buttons !== 1) return;
    const note = noteUnder(event);
    if (note.string === strummed.current) return;
    strummed.current = note.string;
    play(note);
  };

  // Phones only allow sound once a finger lifts. Safari skips the click when
  // taps come quickly, so this can't wait for one.
  const onPointerUp = (event: PointerEvent<HTMLElement>) => {
    if (isTouch.current) play(noteUnder(event));
  };

  const onClick = (event: MouseEvent<HTMLElement>) => {
    if (isTouch.current) return resumeSound();
    // A click without a pointer came from the keyboard.
    if (event.detail === 0) play(cursor ?? { string: 0, fret: 5 });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    isTouch.current = false;
    const move = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    }[event.key];
    if (!move) return;
    event.preventDefault();
    const from = cursor ?? { string: 0, fret: 5 };
    setCursor({
      string: Math.min(STRINGS - 1, Math.max(0, from.string + move[0]!)),
      fret: Math.min(FRETS, Math.max(0, from.fret + move[1]!)),
    });
  };

  return (
    <>
      <Stage
        art={
          <>
            {plucks.map(({ id, note }) => (
              <path
                key={id}
                d={`M${fretX(note.fret)} ${stringY[note.string]}H1600`}
                fill="none"
                strokeWidth="3"
                className="animate-vibrate motion-reduce:hidden"
              />
            ))}
            {last && (
              <circle
                cx={fretX(last.note.fret)}
                cy={stringY[last.note.string]}
                r="11"
                className="fill-accent stroke-bg"
              />
            )}
            {cursor && (
              <circle
                cx={fretX(cursor.fret)}
                cy={stringY[cursor.string]}
                r="17"
                fill="none"
                strokeWidth="4"
                className="stroke-accent-2"
              />
            )}
          </>
        }
      >
        <Hotspot
          label="Guitar strings. Arrow keys move, Enter plucks."
          box={[0, board.top, 1600, board.height]}
          className="touch-pan-y select-none"
          onClick={onClick}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onKeyDown={onKeyDown}
          onBlur={() => setCursor(null)}
        />
      </Stage>

      {hasNotes && (
        // 1.25rem is the gap above the drawing, so this sits level with the icons.
        <div className="absolute inset-x-0 bottom-[calc(100%*248/420+1.25rem)] mx-auto flex max-w-6xl justify-end px-4 sm:px-6">
          <button
            type="button"
            className="pointer-events-auto flex h-10 items-center gap-3 rounded-theme border bg-surface px-3 text-sm font-medium hover:border-accent max-[22rem]:gap-2 max-[22rem]:px-2"
            onClick={() => setCard('notes')}
          >
            The four notes
            <span
              aria-hidden
              className="flex gap-1"
            >
              {tune.map((note, index) => (
                <span
                  key={`${note.string} ${note.fret}`}
                  className={`size-2 rounded-full ${index < matched ? 'bg-accent' : 'bg-line'}`}
                />
              ))}
            </span>
          </button>
        </div>
      )}

      <p
        role="status"
        className="sr-only"
      >
        {cursor && `String ${cursor.string + 1}, fret ${cursor.fret}. `}
        {last && `Played ${noteName(last.note)}.`}
        {hasNotes && matched > 0 && ` ${matched} of ${tune.length} right.`}
      </p>

      {card === 'notes' && <FourNotes onClose={() => setCard(null)} />}
      {card === 'lights' && (
        <Card
          title="The lights just went down"
          done="Find my seat"
          onClose={() => setCard(null)}
        >
          <p>
            Nice playing. That was the signal, and there’s a movie about to
            start. It’s a late one.
          </p>
        </Card>
      )}
    </>
  );
}
