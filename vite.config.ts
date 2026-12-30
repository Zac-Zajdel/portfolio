import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import react from '@vitejs/plugin-react';
import { fumadocsMdx } from 'fumadocs-mdx/vite';
import { nitro } from 'nitro/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  server: { port: 3000 },
  resolve: { tsconfigPaths: true },
  build: {
    // Keep theme scenes and fonts as separate files so a visitor only downloads the ones in use.
    assetsInlineLimit: (file) =>
      /\.(svg|woff2)$/.test(file) ? false : undefined,
  },
  plugins: [
    fumadocsMdx(),
    tailwindcss(),
    tanstackStart({
      prerender: { enabled: true, crawlLinks: true },
      // The blog index is found twice, as /blogs and /blogs/. Keep the first.
      pages: [
        {
          path: '/blogs/',
          prerender: { enabled: false },
          sitemap: { exclude: true },
        },
      ],
      sitemap: { enabled: true, host: 'https://www.zaczajdel.com' },
    }),
    react(),
    nitro({
      preset: 'vercel',
      routeRules: {
        '/projects': { redirect: { to: '/', status: 302 } },
        // Posts that were taken down.
        '/blogs/trying-out-graphql': {
          redirect: { to: '/blogs', status: 301 },
        },
        '/blogs/dependabot': { redirect: { to: '/blogs', status: 301 } },
      },
    }),
  ],
});
