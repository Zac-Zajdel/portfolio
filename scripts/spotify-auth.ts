/**
 * Gets a new Spotify refresh token and saves it to .env: `bun spotify:auth`.
 *
 * First add http://127.0.0.1:8888/callback as a redirect URI for the app at
 * https://developer.spotify.com/dashboard
 */
import { z } from 'zod';

const redirectUri = 'http://127.0.0.1:8888/callback';
const scope = 'user-read-currently-playing user-read-recently-played';

const env = z
  .object({
    SPOTIFY_CLIENT_ID: z.string().min(1),
    SPOTIFY_CLIENT_SECRET: z.string().min(1),
  })
  .parse(process.env);

const state = crypto.randomUUID();
const authorizeUrl = `https://accounts.spotify.com/authorize?${new URLSearchParams(
  {
    response_type: 'code',
    client_id: env.SPOTIFY_CLIENT_ID,
    scope,
    redirect_uri: redirectUri,
    state,
  },
)}`;

const { promise: code, resolve, reject } = Promise.withResolvers<string>();

const server = Bun.serve({
  hostname: '127.0.0.1',
  port: 8888,
  fetch(request) {
    const url = new URL(request.url);
    if (url.pathname !== '/callback')
      return new Response(null, { status: 404 });
    if (url.searchParams.get('state') !== state) {
      return new Response('State did not match. Try again.', { status: 400 });
    }

    const value = url.searchParams.get('code');
    if (!value) {
      reject(new Error(`Spotify said: ${url.searchParams.get('error')}`));
      return new Response('Spotify was not connected.', { status: 400 });
    }
    resolve(value);
    return new Response('Spotify is connected. You can close this tab.');
  },
});

console.log(`Opening Spotify. If nothing happens, visit:\n\n${authorizeUrl}\n`);
if (process.platform === 'darwin') Bun.spawn(['open', authorizeUrl]);

try {
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${btoa(`${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`)}`,
    },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code: await code,
      redirect_uri: redirectUri,
    }),
  });
  if (!response.ok) throw new Error(await response.text());

  const { refresh_token } = z
    .object({ refresh_token: z.string() })
    .parse(await response.json());

  const file = Bun.file('.env');
  const current = (await file.exists()) ? await file.text() : '';
  const line = `SPOTIFY_REFRESH_TOKEN=${refresh_token}`;
  await Bun.write(
    '.env',
    /^SPOTIFY_REFRESH_TOKEN=.*$/m.test(current)
      ? current.replace(/^SPOTIFY_REFRESH_TOKEN=.*$/m, () => line)
      : `${current.trimEnd()}\n${line}\n`,
  );

  console.log(
    'Saved the new token to .env. Copy SPOTIFY_REFRESH_TOKEN to Vercel too.',
  );
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await server.stop();
}
