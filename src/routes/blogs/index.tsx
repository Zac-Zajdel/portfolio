import { createFileRoute } from '@tanstack/react-router';
import { PostList } from '@/components/post-list';
import { getPosts } from '@/lib/posts';
import { pageHead } from '@/lib/site';

export const Route = createFileRoute('/blogs/')({
  loader: () => getPosts(),
  head: () =>
    pageHead({
      path: '/blogs',
      title: 'Blog',
      description: 'Exploring ideas, technology, and creativity.',
    }),
  component: Blog,
});

function Blog() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-14 sm:px-6 sm:pt-20">
      <h1 className="display-[clamp(3rem,8vw,5rem)]">Blog</h1>
      <p className="mt-5 mb-12 max-w-measure text-lg text-muted">
        This is where I share my thoughts, projects, and random discoveries as I
        figure out the ever-changing world of web development and tech.
      </p>
      <PostList posts={Route.useLoaderData()} />
    </div>
  );
}
