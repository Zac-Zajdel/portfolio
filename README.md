# zaczajdel.com

The source for [zaczajdel.com](https://www.zaczajdel.com), my portfolio and blog.

## Stack

- [TanStack Start](https://tanstack.com/start) and React 19, with every page prerendered at build time
- [TanStack Query](https://tanstack.com/query) for the Spotify card and [TanStack Hotkeys](https://tanstack.com/hotkeys) for shortcuts
- [Fumadocs](https://fumadocs.dev/) core and MDX for posts, search and tables of contents
- [Tailwind CSS](https://tailwindcss.com/) 4, with themes built on CSS variables
- [Bun](https://bun.com/) for packages, scripts, linting, formatting and type checks, and [Vercel](https://vercel.com/) for hosting, analytics and speed insights

## Run it locally

```bash
bun install
cp .env.example .env
bun dev
```

The site runs at http://localhost:3000. Everything except the Spotify card works without environment variables. TanStack Devtools are in the corner of the page while the dev server is running, and aren't included in builds.

| Command            | What it does                                            |
| ------------------ | ------------------------------------------------------- |
| `bun dev`          | Starts the dev server                                   |
| `bun run build`    | Builds for Vercel into `.vercel/output`                 |
| `bun preview`      | Serves the last build                                   |
| `bun types:check`  | Checks types with Bun                                   |
| `bun lint`         | Lints with Bun                                          |
| `bun run doctor`   | Scans the whole project with React Doctor               |
| `bun format`       | Formats with Bun                                        |
| `bun new:post`     | Creates a blog post in `content/blogs`                  |
| `bun spotify:auth` | Gets a new Spotify refresh token and saves it to `.env` |

## Connect Spotify

1. Create an app in the [Spotify dashboard](https://developer.spotify.com/dashboard) and add `http://127.0.0.1:8888/callback` as a redirect URI.
2. Put its client ID and secret in `.env`.
3. Run `bun spotify:auth` and approve access.
4. Copy the three `SPOTIFY_*` values to the Vercel project.

Spotify expires the token after 180 days. When the card stops showing music, repeat steps 3 and 4.

## Write a post

Run `bun new:post` and answer two questions. Posts are MDX files in `content/blogs` with a `title`, `description` and `date`, and the build fails if one is missing. Add an `updated` date when you rewrite an older post.

## Add a theme

1. Add a block to `src/styles/themes.css`. Copy an existing one and change the values.
2. Draw a scene in `src/assets/scenes`. It's a 1600 × 420 SVG. On its root element, set `stroke` to the theme's `--accent` and `fill` to its `--bg`, so shapes hide what's behind them. Set `--scene-top` to the empty space above the drawing. Phones only show part of it, the middle unless you set `--scene-x`.
3. Add the theme's id, name and note to `src/lib/themes.ts`.

Code blocks pick up the new colors on their own.

## Checks

The lint and format settings are in `bunfig.toml`.

These run on every pull request, including Dependabot's, and on every push to `main`:

- **Lint:** formatting, lint and types
- **Build:** a full production build
- **React Doctor:** comments on a pull request with any problems it adds, and scans the whole project on `main`

Dependabot checks for package updates every Friday.
