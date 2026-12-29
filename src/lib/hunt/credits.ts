/** Shown when the movie ends. Typing it in the terminal brings up the riddle. */
export const finalCommand = './after-credits';

/** The end credits, top to bottom. */
export const credits: { role?: string; lines: string[] }[] = [
  { lines: ['A Zac Zajdel picture'] },
  { role: 'Written and directed by', lines: ['Zac Zajdel'] },
  { role: 'Starring', lines: ['You'] },
  {
    role: 'Filmed on location in',
    lines: ['Dallas, Texas', 'Pittsburgh, Pennsylvania'],
  },
  { role: 'Tickets', lines: ['Reunion Tower'] },
  { role: 'Transportation', lines: ['One very steep incline'] },
  { role: 'Music', lines: ['Four notes, played by you'] },
  {
    lines: [
      'No cats were harmed in the making of this film.',
      'The director is allergic.',
    ],
  },
  {
    role: 'Special thanks',
    lines: ['Anyone who clicks on things that don’t look clickable'],
  },
];
