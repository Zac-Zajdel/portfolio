import { Link } from '@tanstack/react-router';
import type { PostSummary } from '@/lib/posts';
import { formatDate } from '@/lib/site';

export function PostList({ posts }: { posts: PostSummary[] }) {
  return (
    <ul className="border-t">
      {posts.map((post) => (
        <li
          key={post.slug}
          className="border-b"
        >
          <Link
            to="/blogs/$slug"
            params={{ slug: post.slug }}
            className="group grid gap-1 py-5 sm:grid-cols-[9rem_1fr] sm:gap-6"
          >
            <time
              dateTime={post.date}
              className="text-sm text-muted sm:pt-1"
            >
              {formatDate(post.date)}
            </time>
            <span>
              <span className="text-lg font-semibold group-hover:text-accent">
                {post.title}
              </span>
              <span className="mt-1 block text-muted">{post.description}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
