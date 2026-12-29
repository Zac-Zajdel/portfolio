import { z } from 'zod';

const API = 'https://api.spotify.com/v1/me/player';

const envSchema = z.object({
  SPOTIFY_CLIENT_ID: z.string().min(1),
  SPOTIFY_CLIENT_SECRET: z.string().min(1),
  SPOTIFY_REFRESH_TOKEN: z.string().min(1),
});

const tokenSchema = z.object({
  access_token: z.string(),
  expires_in: z.number(),
});

const trackSchema = z.object({
  name: z.string(),
  artists: z.array(z.object({ name: z.string() })),
  album: z.object({
    name: z.string(),
    images: z.array(z.object({ url: z.url(), width: z.number().nullish() })),
  }),
  external_urls: z.object({ spotify: z.url() }),
});

const currentSchema = z.object({
  is_playing: z.boolean(),
  item: z.unknown(),
});

const recentSchema = z.object({
  items: z.array(z.object({ track: trackSchema })),
});

type Track = {
  title: string;
  artist: string;
  album: string;
  image?: string;
  url: string;
};

export type NowPlaying =
  { status: 'playing' | 'recent'; track: Track } | { status: 'idle' };

function toTrack(track: z.infer<typeof trackSchema>): Track {
  // Images are listed largest first. The middle one is plenty for a thumbnail.
  const image = track.album.images[1] ?? track.album.images[0];
  return {
    title: track.name,
    artist: track.artists.map((artist) => artist.name).join(', '),
    album: track.album.name,
    image: image?.url,
    url: track.external_urls.spotify,
  };
}

let cachedToken: { value: string; expiresAt: number } | undefined;

async function getAccessToken() {
  if (cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.value;
  }

  const env = envSchema.parse(process.env);
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${btoa(`${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`)}`,
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: env.SPOTIFY_REFRESH_TOKEN,
    }),
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    throw new Error(
      `Spotify token refresh failed (${response.status}): ${await response.text()}`,
    );
  }

  const token = tokenSchema.parse(await response.json());
  cachedToken = {
    value: token.access_token,
    // Refresh a minute early so a token never expires mid-request.
    expiresAt: Date.now() + (token.expires_in - 60) * 1000,
  };
  return cachedToken.value;
}

async function get(path: string) {
  const response = await fetch(`${API}${path}`, {
    headers: { Authorization: `Bearer ${await getAccessToken()}` },
    signal: AbortSignal.timeout(5000),
  });
  if (response.status === 401) cachedToken = undefined;
  return response;
}

export async function getNowPlaying(): Promise<NowPlaying> {
  const current = await get('/currently-playing');

  // 204 means nothing is open in Spotify.
  if (current.status !== 204) {
    if (!current.ok) {
      throw new Error(`Spotify currently-playing failed (${current.status})`);
    }
    const { is_playing, item } = currentSchema.parse(await current.json());
    // Podcasts and ads have a different shape and are treated as not playing.
    const track = trackSchema.safeParse(item);
    if (is_playing && track.success) {
      return { status: 'playing', track: toTrack(track.data) };
    }
  }

  const recent = await get('/recently-played?limit=1');
  // Tokens made before the recently-played scope was added get a 403 here.
  if (!recent.ok) return { status: 'idle' };

  const last = recentSchema.parse(await recent.json()).items[0];
  return last
    ? { status: 'recent', track: toTrack(last.track) }
    : { status: 'idle' };
}
