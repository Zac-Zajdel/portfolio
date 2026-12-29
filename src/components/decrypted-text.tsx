import { useEffect, useState } from 'react';
import { prefersStill } from '@/lib/motion';

const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!@#$%&*+';
const randomGlyph = () => glyphs[Math.floor(Math.random() * glyphs.length)];

/** Frames where every letter is scrambled, before the first one settles. */
const HOLD = 6;

/**
 * Scrambles its letters, then settles them from left to right. Based on
 * Decrypted Text from reactbits.dev, without its animation library.
 *
 * It plays each time `active` turns on. The letters are drawn over the real text,
 * which stays in place to hold the space, so nothing around it moves.
 */
export function DecryptedText({
  text,
  active,
}: {
  text: string;
  active: boolean;
}) {
  // What to draw over each letter. Undefined means the letter itself.
  const [scramble, setScramble] = useState<(string | undefined)[]>([]);
  const isPlaying = scramble.some(Boolean);

  useEffect(() => {
    if (!active || prefersStill()) {
      return;
    }
    let frame = 0;
    const timer = setInterval(() => {
      const settled = frame - HOLD;
      setScramble(
        Array.from(text, (letter, index) =>
          index < settled || letter === ' ' ? undefined : randomGlyph(),
        ),
      );
      if (settled >= text.length) clearInterval(timer);
      frame += 1;
    }, 28);
    return () => {
      clearInterval(timer);
      setScramble([]);
    };
  }, [active, text]);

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
                  className="relative inline-block text-accent"
                >
                  <span className="invisible">{letter}</span>
                  <span className="absolute inset-0 text-center">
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
