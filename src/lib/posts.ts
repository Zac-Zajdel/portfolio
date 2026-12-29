import { notFound } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { source } from '@/lib/source';

export type PostSummary = {
  slug: string;
  title: string;
  description: string;
  date: string;
};

function allPosts(): (PostSummary & { path: string; updated?: string })[] {
  return source
    .getPages()
    .map((page) => ({
      path: page.path,
      slug: page.slugs.join('/'),
      title: page.data.title,
      description: page.data.description,
      date: page.data.date,
      updated: page.data.updated,
    }))
    .toSorted((a, b) => b.date.localeCompare(a.date));
}

const summarize = ({ slug, title, description, date }: PostSummary) => ({
  slug,
  title,
  description,
  date,
});

export const getPosts = createServerFn({ method: 'GET' }).handler(() =>
  allPosts().map(summarize),
);

export const getPost = createServerFn({ method: 'GET' })
  .validator((slug: string) => slug)
  .handler(({ data: slug }) => {
    const posts = allPosts();
    const index = posts.findIndex((post) => post.slug === slug);
    const post = posts[index];
    if (!post) throw notFound();

    const newer = posts[index - 1];
    const older = posts[index + 1];
    return {
      ...post,
      newer: newer && summarize(newer),
      older: older && summarize(older),
    };
  });
