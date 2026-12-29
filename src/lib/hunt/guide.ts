import type { Stop } from '@/lib/hunt/progress';

const afterStop: Record<Stop, string> = {
  ticket: 'You have a ticket to Pittsburgh. Go find your ride.',
  notes: 'You have four notes to play. Go find a guitar.',
  tune: 'The lights are down. Go find your movie.',
  film: 'There’s one more scene. Look for the old green screen.',
  riddle: 'You finished the hunt. Start over any time to show someone.',
};

/** Where the hunt goes next. The theme menu and every early card say this. */
export function directions(found: readonly Stop[]) {
  const last = found.at(-1);
  return last
    ? afterStop[last]
    : 'Start with Lone Star and look for something to click.';
}
