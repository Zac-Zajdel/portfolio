import { queryOptions, useQuery } from '@tanstack/react-query';
import { SiSpotify } from 'react-icons/si';
import { site } from '@/lib/site';
import type { NowPlaying as Data } from '@/server/spotify';

const headings = {
  loading: 'Checking Spotify',
  playing: 'Listening now',
  recent: 'Last played',
  idle: 'Not listening right now',
};

const nowPlayingQuery = queryOptions({
  queryKey: ['now-playing'],
  queryFn: async ({ signal }): Promise<Data> => {
    const response = await fetch('/api/spotify', { signal });
    if (!response.ok) throw new Error(`Spotify lookup: ${response.status}`);
    return response.json();
  },
  // Polling pauses by itself while the tab is in the background.
  refetchInterval: 60_000,
  staleTime: 30_000,
  retry: 1,
});

export function NowPlaying() {
  const { data, isError } = useQuery(nowPlayingQuery);
  const status = isError ? 'idle' : (data?.status ?? 'loading');
  const track = !isError && data && 'track' in data ? data.track : undefined;

  return (
    <a
      href={track?.url ?? site.spotifyProfile}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-4 rounded-theme border bg-surface p-3 pr-5 transition-colors hover:border-accent"
    >
      {track?.image ? (
        <img
          src={track.image}
          alt=""
          width={56}
          height={56}
          className="size-14 rounded-[min(var(--radius),6px)]"
        />
      ) : (
        <span className="grid size-14 shrink-0 place-items-center">
          <SiSpotify
            className="size-8 text-accent"
            aria-hidden
          />
        </span>
      )}
      <span className="min-w-0 text-sm">
        <span className="block text-muted">{headings[status]}</span>
        <span className="block truncate font-semibold">
          {track?.title ?? 'My Spotify profile'}
        </span>
        {track && (
          <span className="block truncate text-muted">{track.artist}</span>
        )}
      </span>
    </a>
  );
}
