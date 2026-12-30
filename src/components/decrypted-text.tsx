import { useEffect, useState } from 'react';
import { prefersStill } from '@/lib/motion';
import { pick } from '@/lib/random';

const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!@#$%&*+';
const alienGlyphs = 'abcdefghijklmnopqrstuvwxyz';

/** Frames where every letter is scrambled, before the first one settles. */
const HOLD = 6;

/**
 * Scrambles its letters, then settles them from left to right. Based on
 * Decrypted Text from reactbits.dev, without its animation library.
 *
 * It plays each time `active` turns on. The letters are drawn over the real text,
 * which stays in place to hold the space, so nothing around it moves.
 *
 * With `alien`, it translates slowly from the Close Encounter theme's alphabet.
 */
export function DecryptedText({
  text,
  active,
  alien = false,
}: {
  text: string;
  active: boolean;
  alien?: boolean;
}) {
  // What to draw over each letter. Undefined means the letter itself.
  const [scramble, setScramble] = useState<(string | undefined)[]>([]);
  const isPlaying = scramble.some(Boolean);

  useEffect(() => {
    if (!active || prefersStill()) {
      return;
    }
    let frame = 0;
    const letters = alien ? alienGlyphs : glyphs;
    const timer = setInterval(
      () => {
        const settled = frame - HOLD;
        setScramble(
          Array.from(text, (letter, index) =>
            index < settled || letter === ' ' ? undefined : pick(letters),
          ),
        );
        if (settled >= text.length) clearInterval(timer);
        frame += 1;
      },
      alien ? 65 : 28,
    );
    return () => {
      clearInterval(timer);
      setScramble([]);
    };
  }, [active, alien, text]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span
        aria-hidden
        className="relative inline-block"
      >
        <span className={isPlaying ? 'invisible' : ''}>{text}</span>
        {isPlaying && (
          // Split up, letters lose their kerning and take slightly more room.
          <span className="absolute inset-0 whitespace-nowrap">
            {Array.from(text, (letter, index) =>
              scramble[index] ? (
                <span
                  // Letters never move, so their position identifies them.
                  // oxlint-disable-next-line react/no-array-index-key
                  key={index}
                  className={`relative inline-block ${alien ? 'text-accent-2' : 'text-accent'}`}
                >
                  <span className="invisible">{letter}</span>
                  <span
                    className={`absolute inset-0 flex justify-center ${alien ? 'font-alien text-[0.8em] font-normal' : ''}`}
                  >
                    {scramble[index]}
                  </span>
                </span>
              ) : (
                letter
              ),
            )}
          </span>
        )}
      </span>
    </>
  );
}
