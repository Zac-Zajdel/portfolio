/** Colors, fonts and scenes for each theme live in `src/styles/themes.css`. */
export const themes = [
  {
    id: 'lone-star',
    label: 'Lone Star',
    note: 'Dallas, the city I call home these days. Yes, the summers really are that hot.',
  },
  {
    id: 'steel-city',
    label: 'Steel City',
    note: 'Pittsburgh, where I’m from. Go Steelers!',
  },
  {
    id: 'fretboard',
    label: 'Fretboard',
    note: 'A guitar fretboard. I play in my spare time.',
  },
  {
    id: 'late-night',
    label: 'Late Night Movie',
    note: 'An old movie theater, right before the film starts.',
  },
  {
    id: 'phosphor',
    label: 'Phosphor',
    note: 'An old green-screen terminal.',
  },
  {
    id: 'tokyo-night',
    label: 'Tokyo Night',
    note: 'Tokyo, with Mount Fuji in the background. It’s next on my bucket list.',
  },
  {
    id: 'catppuccin-mocha',
    label: 'Catppuccin Mocha',
    note: 'A cat by the window on a rainy night. I’m allergic to cats.',
  },
  {
    id: 'catppuccin-latte',
    label: 'Catppuccin Latte',
    note: 'A cafe at 8 a.m. Still allergic to cats.',
  },
  {
    id: 'gruvbox',
    label: 'Gruvbox',
    note: 'A river valley with mountains and pine trees.',
  },
  {
    id: 'rose-pine',
    label: 'Rosé Pine',
    note: 'The moon rising over a lake.',
  },
  {
    id: 'nord',
    label: 'Nord',
    note: 'The northern lights over a fjord.',
  },
] as const;

export type ThemeId = (typeof themes)[number]['id'];
export type ThemeChoice = ThemeId | 'auto';

const STORAGE_KEY = 'theme';

/** What a first-time visitor sees. */
const DEFAULT: ThemeId = 'lone-star';

/** What Auto picks for each system setting. */
export const AUTO = { light: 'lone-star', dark: 'steel-city' } as const;

const labels: Record<string, string> = Object.fromEntries(
  themes.map(({ id, label }) => [id, label]),
);
const isThemeId = (value: unknown): value is ThemeId =>
  typeof value === 'string' && Object.hasOwn(labels, value);

const prefersLight = () => matchMedia('(prefers-color-scheme: light)');

export function resolveTheme(choice: ThemeChoice): ThemeId {
  if (choice !== 'auto') return choice;
  return prefersLight().matches ? AUTO.light : AUTO.dark;
}

export function savedTheme(): ThemeChoice {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'auto' || isThemeId(saved) ? saved : DEFAULT;
  } catch {
    return DEFAULT;
  }
}

/**
 * Points the page at a theme. The name goes into a CSS variable, which the
 * `theme-name` utility prints. That way it's right on first paint, even though
 * the HTML is the same for every visitor.
 *
 * This also runs as an inline script, so it can only use its arguments.
 */
function applyTheme(id: string, label: string) {
  const root = document.documentElement;
  root.dataset.theme = id;
  root.style.setProperty('--theme-name', JSON.stringify(label));
}

/** Show a theme without remembering it. */
export function previewTheme(choice: ThemeChoice) {
  const id = resolveTheme(choice);
  applyTheme(id, labels[id]!);
  // Some phone browsers color their toolbars with this.
  const { backgroundColor } = getComputedStyle(document.documentElement);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', backgroundColor);
}

/** Show a theme and remember it for the next visit. */
export function saveTheme(choice: ThemeChoice) {
  previewTheme(choice);
  try {
    localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // Storage can be blocked. The theme still applies to this visit.
  }
}

/** Switch to any theme other than the one showing. */
export function saveRandomTheme() {
  const current = document.documentElement.dataset.theme;
  const others = themes.filter((theme) => theme.id !== current);
  const next = others[Math.floor(Math.random() * others.length)];
  if (next) saveTheme(next.id);
}

const refresh = () => previewTheme(savedTheme());

/** Keep the page right when the system theme or another tab changes it. */
export function watchTheme() {
  refresh();
  const media = prefersLight();
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) refresh();
  };

  media.addEventListener('change', refresh);
  window.addEventListener('storage', onStorage);
  return () => {
    media.removeEventListener('change', refresh);
    window.removeEventListener('storage', onStorage);
  };
}

/** Runs in <head> before first paint, so the page never flashes the wrong theme. */
export const themeScript = `(function(){var c=${JSON.stringify(labels)},t;try{t=localStorage.getItem('${STORAGE_KEY}')}catch(e){}if(t==='auto')t=matchMedia('(prefers-color-scheme: light)').matches?'${AUTO.light}':'${AUTO.dark}';if(!Object.hasOwn(c,t))t='${DEFAULT}';(${applyTheme.toString()})(t,c[t])})()`;
