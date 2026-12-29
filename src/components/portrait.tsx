import small from '@/assets/me-240.webp';
import large from '@/assets/me-448.webp';
import { site } from '@/lib/site';

type PortraitProps = {
  className: string;
  /** The width it shows at, so the browser can pick the right file. */
  sizes: string;
};

export function Portrait({ className, sizes }: PortraitProps) {
  return (
    <img
      src={large}
      srcSet={`${small} 240w, ${large} 448w`}
      sizes={sizes}
      alt={site.name}
      width={448}
      height={448}
      fetchPriority="high"
      className={`rounded-full border-2 border-accent object-cover ${className}`}
    />
  );
}
