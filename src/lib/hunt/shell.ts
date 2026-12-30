import { finalCommand } from '@/lib/hunt/credits';
import { site } from '@/lib/site';
import { type ThemeId, themes } from '@/lib/themes';

const files: Record<string, string[]> = {
  'about.txt': [
    `${site.name}, ${site.role.toLowerCase()}.`,
    'From Pittsburgh. Lives in Dallas.',
    'Leads the team behind the core platform at Rimsys.',
  ],
  'tools.txt': ['TypeScript, Rust, Go, PHP', 'React, Vue, Laravel, Node.js'],
  'todo.txt': ['[x] rebuild this website', '[ ] touch grass'],
};

export type Result = {
  lines?: string[];
  action?:
    'clear' | 'exit' | 'riddle' | 'reset' | 'meltdown' | { theme: ThemeId };
};

const help = [
  'ls            list the files here',
  'cat <file>    read one',
  'theme <name>  change the theme',
  'reset         start the hunt over',
  'clear         clear the screen',
  'exit          leave',
];

const commands: Record<string, (words: string[], line: string) => Result> = {
  help: () => ({ lines: help }),
  ls: () => ({ lines: Object.keys(files) }),
  cat: ([name]) => {
    if (!name) return { lines: ['cat: which file?'] };
    const file = Object.hasOwn(files, name) ? files[name] : undefined;
    return { lines: file ?? [`cat: ${name}: No such file`] };
  },
  theme: (words) => {
    const name = words.join('-').toLowerCase();
    const theme = themes.find(({ id }) => id === name);
    if (theme) return { action: { theme: theme.id } };
    return { lines: themes.map(({ id }) => id) };
  },
  echo: (words) => ({ lines: [words.join(' ')] }),
  whoami: () => ({ lines: ['visitor'] }),
  pwd: () => ({ lines: ['/home/visitor'] }),
  date: () => ({ lines: [new Date().toString()] }),
  sudo: () => ({ lines: ['visitor is not in the sudoers file.'] }),
  rm: () => ({ lines: ['rm: this is a read-only website'] }),
  touch: ([name]) => ({
    lines: [
      name === 'grass'
        ? 'You have to go outside for that one.'
        : 'touch: this is a read-only website',
    ],
  }),
  reset: () => ({ action: 'reset' }),
  clear: () => ({ action: 'clear' }),
  exit: () => ({ action: 'exit' }),
};

const lettersIn = (text: string) => text.toLowerCase().replace(/[^a-z]/g, '');

/**
 * A fork bomb, like `:(){ :|:& };:`. On a real computer it starts copies of itself
 * until everything freezes. Here it's only text, and it isn't in the help.
 */
const forkBomb = /^(:|\w+)\(\)\{\1\|\1&\};?\1?$/;

/** What the terminal says once it's back. */
export const reboot = [
  'Rebooting...',
  'Processes: 1 (was 4,194,304)',
  'Damage: none. This is a website.',
  'Please don’t try that on a real computer.',
];

/** Runs one line typed into the terminal. */
export function run(input: string): Result {
  const line = input.trim();
  if (!line) return {};
  // Forgiving, since not everyone here has used a terminal before.
  if (lettersIn(line) === lettersIn(finalCommand)) {
    return { action: 'riddle' };
  }
  if (forkBomb.test(line.replace(/\s/g, ''))) return { action: 'meltdown' };
  const [name = '', ...words] = line.split(/\s+/);
  if (Object.hasOwn(commands, name)) return commands[name]!(words, line);
  return { lines: [`${name}: command not found. Try help.`] };
}
