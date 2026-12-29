import { type CSSProperties, lazy, Suspense } from 'react';
import { ReunionTower } from '@/components/hunt/reunion-tower';
import { Stage } from '@/components/hunt/stage';
import { useHunt } from '@/lib/hunt/progress';
import { type ThemeId, useTheme } from '@/lib/themes';

// Only the drawing someone is looking at gets loaded.
const Incline = lazy(() => import('@/components/hunt/incline'));
const Fretboard = lazy(() => import('@/components/hunt/fretboard'));
const Theater = lazy(() => import('@/components/hunt/theater'));
const Phosphor = lazy(() => import('@/components/hunt/phosphor'));
const Lawn = lazy(() => import('@/components/hunt/lawn'));
const Cafe = lazy(() => import('@/components/hunt/cafe'));
const Forest = lazy(() => import('@/components/hunt/forest'));
const Fireworks = lazy(() => import('@/components/hunt/fireworks'));
const Aurora = lazy(() => import('@/components/hunt/aurora'));
const Encounter = lazy(() => import('@/components/hunt/encounter'));

// The incline is at the far end of Pittsburgh, where phones can't see it.
const farEnd = { '--scene-x': '100%' } as CSSProperties;

/** The home page drawing. In some themes, part of it does something. */
export function LiveScene() {
  const theme = useTheme();
  const { found } = useHunt();

  return (
    <div
      className="pointer-events-none relative scene-snug aspect-[1600/420] w-full overflow-x-clip"
      style={
        theme === 'steel-city' && found.includes('ticket') ? farEnd : undefined
      }
    >
      <Suspense fallback={<Stage />}>{drawingFor(theme)}</Suspense>
    </div>
  );
}

function drawingFor(theme: ThemeId | null) {
  switch (theme) {
    case 'lone-star':
      return <ReunionTower />;
    case 'steel-city':
      return <Incline />;
    case 'fretboard':
      return <Fretboard />;
    case 'late-night':
      return <Theater />;
    case 'phosphor':
      return <Phosphor />;
    case 'gruvbox':
      return <Forest />;
    case 'tokyo-night':
      return <Fireworks />;
    case 'nord':
      return <Aurora />;
    case 'close-encounter':
      return <Encounter />;
    case 'catppuccin-latte':
      return <Cafe />;
    case 'touch-grass':
      return <Lawn />;
    default:
      return <Stage />;
  }
}
