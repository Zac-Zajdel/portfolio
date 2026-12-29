import { lazy, Suspense, useState } from 'react';
import { Card } from '@/components/hunt/card';
import { Hotspot, Stage } from '@/components/hunt/stage';
import { directions } from '@/lib/hunt/guide';
import { useHunt } from '@/lib/hunt/progress';

const Film = lazy(() => import('@/components/hunt/film'));

/** The movie theater. The film only runs once someone has played the four notes. */
export default function Theater() {
  const [isOpen, setIsOpen] = useState(false);
  const { found } = useHunt();
  const isShowing = found.includes('tune');
  const close = () => setIsOpen(false);

  return (
    <>
      <Stage
        art={
          <path
            d="M784 116L784 170L828 143z"
            className={isShowing ? 'fill-accent' : undefined}
          />
        }
      >
        <Hotspot
          label="Play the movie"
          box={[715, 58, 170, 170]}
          className="group rounded-full"
          onClick={() => setIsOpen(true)}
        >
          <span
            aria-hidden
            className="absolute inset-[6.5%] rounded-full bg-accent opacity-0 transition-opacity group-hover:opacity-15"
          />
        </Hotspot>
      </Stage>

      <Suspense>
        {isOpen && isShowing && <Film onClose={close} />}
        {isOpen && !isShowing && (
          <Card
            title="It’s not time yet"
            done="I’ll come back"
            onClose={close}
          >
            <p>The movie hasn’t started, and the lights are still up.</p>
            <p>{directions(found)}</p>
          </Card>
        )}
      </Suspense>
    </>
  );
}
