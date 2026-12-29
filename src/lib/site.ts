export const site = {
  name: 'Zac Zajdel',
  role: 'Full-Stack Software Engineer',
  email: 'zaczajdel213@gmail.com',
  description:
    'The portfolio and blog of Zac Zajdel, a full-stack software engineer in Dallas, TX.',
  url: 'https://www.zaczajdel.com',
  repo: 'https://github.com/Zac-Zajdel/portfolio',
  twitter: '@zac_zajdel',
  spotifyProfile: 'https://open.spotify.com/user/zaczajdel213',
} as const;

// Share previews made on your computer should show the local image, not the one
// that's already live.
const imageOrigin = import.meta.env.DEV ? 'http://localhost:3000' : site.url;

type PageMeta = {
  path: string;
  title?: string;
  description?: string;
  image?: string;
  type?: 'website' | 'article';
};

/** Head tags for one page: title, description, canonical URL and social card. */
export function pageHead({
  path,
  title,
  description = site.description,
  image = '/og/blogs/image.png',
  type = 'website',
}: PageMeta) {
  const fullTitle = title
    ? `${title} | ${site.name}`
    : `${site.name}, ${site.role}`;
  const url = `${site.url}${path === '/' ? '' : path}`;
  const imageUrl = `${imageOrigin}${image}`;
  const shareTitle = title ?? site.name;
  const imageAlt = `${shareTitle}, on a drawing of the Dallas skyline`;

  return {
    meta: [
      { title: fullTitle },
      { name: 'description', content: description },
      { property: 'og:title', content: shareTitle },
      { property: 'og:description', content: description },
      { property: 'og:site_name', content: site.name },
      { property: 'og:type', content: type },
      { property: 'og:url', content: url },
      { property: 'og:image', content: imageUrl },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: imageAlt },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:site', content: site.twitter },
      { name: 'twitter:creator', content: site.twitter },
      { name: 'twitter:url', content: url },
      { name: 'twitter:title', content: shareTitle },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: imageUrl },
      { name: 'twitter:image:alt', content: imageAlt },
    ],
    links: [{ rel: 'canonical', href: url }],
  };
}

const dateFormat = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});

export const formatDate = (date: string) => dateFormat.format(new Date(date));
