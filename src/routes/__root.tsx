import bodyFont from '@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2?url';
import {
  createRootRoute,
  HeadContent,
  Outlet,
  ScriptOnce,
  Scripts,
} from '@tanstack/react-router';
import { lazy, Suspense, useEffect } from 'react';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { VercelInsights } from '@/components/vercel-insights';
import { site } from '@/lib/site';
import { themeScript, watchTheme } from '@/lib/themes';
import appCss from '@/styles/app.css?url';

// `import.meta.env.DEV` is false in a build, so none of this ships.
const Devtools = import.meta.env.DEV
  ? lazy(() => import('@/components/devtools'))
  : () => null;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      // The default theme's background. `showTheme` keeps it up to date.
      { name: 'theme-color', content: '#ecdcc0' },
      { name: 'application-name', content: site.name },
      { name: 'author', content: site.name },
    ],
    links: [
      // Every theme uses this font, so it starts loading before the CSS is read.
      {
        rel: 'preload',
        as: 'font',
        type: 'font/woff2',
        href: bodyFont,
        crossOrigin: 'anonymous',
      },
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      {
        rel: 'icon',
        type: 'image/png',
        sizes: '32x32',
        href: '/favicon-32x32.png',
      },
      {
        rel: 'apple-touch-icon',
        sizes: '180x180',
        href: '/apple-touch-icon.png',
      },
      { rel: 'manifest', href: '/site.webmanifest' },
    ],
  }),
  component: RootDocument,
});

function RootDocument() {
  useEffect(watchTheme, []);

  return (
    // The theme script sets data-theme before React loads, so the server HTML differs.
    <html
      lang="en"
      suppressHydrationWarning
    >
      <head>
        <HeadContent />
        <ScriptOnce>{themeScript}</ScriptOnce>
      </head>
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-10 focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main
          id="main"
          className="flex-1"
        >
          <Outlet />
        </main>
        <SiteFooter />
        <VercelInsights />
        <Suspense>
          <Devtools />
        </Suspense>
        <Scripts />
      </body>
    </html>
  );
}
