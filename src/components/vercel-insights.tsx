import { useMatches } from '@tanstack/react-router';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';

/** Visitor and page speed reporting. Both are viewed in the Vercel dashboard. */
export function VercelInsights() {
  // Reports every post as /blogs/$slug, so their speeds are grouped together.
  const route = useMatches({ select: (matches) => matches.at(-1)?.fullPath });

  return (
    <>
      <Analytics />
      <SpeedInsights route={route} />
    </>
  );
}
