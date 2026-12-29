import { Volume2 } from 'lucide-react';
import { Card } from '@/components/hunt/card';
import { playTune, STRINGS, tune } from '@/lib/hunt/guitar';

const strings = Array.from({ length: STRINGS }, (_, index) => index);
const gap = 18;
const spelledOut = tune
  .map(({ string, fret }) => `string ${string + 1}, fret ${fret}`)
  .join('. Then ');

/** The second clue: four notes, written as guitar tab. */
export function FourNotes({ onClose }: { onClose: () => void }) {
  return (
    <Card
      title="Somebody left four notes up here"
      done="Go find a guitar"
      onClose={onClose}
    >
      <p>
        Each line is a guitar string, and each number is the fret to play. Go
        left to right.
      </p>
      <svg
        viewBox={`0 0 400 ${gap * STRINGS}`}
        role="img"
        aria-label={`Counting strings from the top: ${spelledOut}.`}
        className="w-full"
      >
        {strings.map((string) => (
          <path
            key={string}
            d={`M0 ${gap * (string + 0.5)}H400`}
            className="stroke-muted"
          />
        ))}
        {tune.map(({ string, fret }, index) => (
          <g
            key={`${string} ${fret}`}
            transform={`translate(${80 + index * 80} ${gap * (string + 0.5)})`}
          >
            <circle
              r="9"
              className="fill-surface"
            />
            <text
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-accent font-mono text-[17px] font-bold"
            >
              {fret}
            </text>
          </g>
        ))}
      </svg>
      <button
        type="button"
        className="flex items-center gap-2 font-medium text-fg link"
        onClick={playTune}
      >
        <Volume2
          className="size-4"
          aria-hidden
        />
        Hear them
      </button>
    </Card>
  );
}
