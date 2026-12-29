export const riddle = {
  question: 'They say it’s always greener on the other side. What is it?',
  /** Any answer containing a match counts, so "the grass" works too. */
  answer: /\b(grass|lawn)\b/i,
  /** Each one gives more away. The last one repeats. */
  hints: [
    'You mow it.',
    'G R _ _ S',
    'It’s grass.',
    'It’s still grass.',
    'Really? 🙂',
  ],
};
