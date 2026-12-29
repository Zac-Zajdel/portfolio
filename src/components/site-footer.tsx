import { Shuffle } from 'lucide-react';
import { SocialLinks } from '@/components/social-links';
import { saveRandomTheme } from '@/lib/themes';

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-3 sm:px-6">
        <button
          type="button"
          className="group flex h-10 items-center gap-2 text-sm font-medium hover:text-accent"
          onClick={saveRandomTheme}
        >
          <Shuffle
            className="size-4 text-accent transition-transform group-hover:rotate-180"
            aria-hidden
          />
          Take me somewhere else
        </button>
        <SocialLinks />
      </div>
    </footer>
  );
}
