import { createFileRoute, Link } from '@tanstack/react-router';
import { AnchorProvider, type TOCItemType, TOCItem } from 'fumadocs-core/toc';
import { Suspense, use } from 'react';
import { PostBody } from '@/components/mdx';
import { blogClient } from '@/lib/collections';
import { getPost, type PostSummary } from '@/lib/posts';
import { formatDate, pageHead, site } from '@/lib/site';

export const Route = createFileRoute('/blogs/$slug')({
  loader: async ({ params }) => {
    const post = await getPost({ data: params.slug });
    await blogClient.getPage(post.path)?.preload();
    return post;
  },
  head: ({ loaderData: post }) =>
    post
      ? pageHead({
          path: `/blogs/${post.slug}`,
          title: post.title,
          description: post.description,
          image: `/og/blogs/${post.slug}/image.png`,
          type: 'article',
        })
      : {},
  component: PostPage,
});

function PostPage() {
  return (
    <Suspense>
      <Post />
    </Suspense>
  );
}

function Post() {
  const post = Route.useLoaderData();
  const page = blogClient.getPage(post.path);
  if (!page) throw new Error(`No content for ${post.path}`);

  const { toc } = use(page.load());

  return (
    <div className="mx-auto grid max-w-6xl px-4 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-[minmax(0,44rem)_1fr] lg:gap-16">
      <article className="min-w-0">
        <header className="mb-10 border-b pb-8">
          <h1 className="display-[clamp(2.5rem,6vw,4rem)]">{post.title}</h1>
          <p className="mt-4 text-lg text-muted">{post.description}</p>
          <p className="mt-4 text-sm text-muted">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            {post.updated && (
              <>
                {' · Updated '}
                <time dateTime={post.updated}>{formatDate(post.updated)}</time>
              </>
            )}
          </p>
        </header>

        <PostBody Content={page.body} />

        <footer className="mt-16">
          <a
            href={`${site.repo}/blob/main/content/blogs/${post.path}`}
            className="text-sm link"
          >
            Edit this post on GitHub
          </a>
          <nav
            aria-label="More posts"
            className="mt-6 grid gap-4 border-t pt-6 sm:grid-cols-2"
          >
            <Neighbor
              label="Older"
              post={post.older}
            />
            <Neighbor
              label="Newer"
              post={post.newer}
              className="sm:col-start-2 sm:text-right"
            />
          </nav>
        </footer>
      </article>

      <aside className="hidden lg:block">
        <TableOfContents toc={toc} />
      </aside>
    </div>
  );
}

function Neighbor({
  label,
  post,
  className,
}: {
  label: string;
  post?: PostSummary;
  className?: string;
}) {
  if (!post) return null;
  return (
    <Link
      to="/blogs/$slug"
      params={{ slug: post.slug }}
      className={`group block ${className ?? ''}`}
    >
      <span className="block text-sm text-muted">{label}</span>
      <span className="font-semibold group-hover:text-accent">
        {post.title}
      </span>
    </Link>
  );
}

function TableOfContents({ toc }: { toc: TOCItemType[] }) {
  if (toc.length < 2) return null;
  return (
    <AnchorProvider toc={toc}>
      <nav
        aria-labelledby="toc-title"
        className="sticky top-10 max-h-[calc(100dvh-5rem)] overflow-y-auto"
      >
        <h2
          id="toc-title"
          className="mb-3 text-sm font-semibold"
        >
          On this page
        </h2>
        <ul className="border-l text-sm">
          {toc.map((item) => (
            <li key={item.url}>
              <TOCItem
                href={item.url}
                className="-ml-px block border-l-2 border-transparent py-1.5 text-muted hover:text-fg data-[active=true]:border-accent data-[active=true]:text-fg"
                style={{ paddingLeft: `${(item.depth - 1) * 0.875}rem` }}
              >
                {item.title}
              </TOCItem>
            </li>
          ))}
        </ul>
      </nav>
    </AnchorProvider>
  );
}
