import { createFileRoute } from '@tanstack/react-router';
import { getNowPlaying, type NowPlaying } from '@/server/spotify';

export const Route = createFileRoute('/api/spotify')({
  server: {
    handlers: {
      GET: async () => {
        try {
          return Response.json(await getNowPlaying(), {
            headers: {
              'Cache-Control':
                'public, max-age=0, s-maxage=30, stale-while-revalidate=60',
            },
          });
        } catch (error) {
          console.error(error);
          return Response.json({ status: 'idle' } satisfies NowPlaying, {
            status: 502,
          });
        }
      },
    },
  },
});
