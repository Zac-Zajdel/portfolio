import { Link } from '@tanstack/react-router';

export function NotFound() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <title>Page not found | Zac Zajdel</title>
      <h1 className="display-[3.5rem]">That page isn’t here</h1>
      <p className="mt-4 max-w-measure text-lg text-muted">
        The link may be old, or the page may have moved.
      </p>
      <p className="mt-8 flex gap-6 font-medium">
        <Link
          to="/"
          className="link"
        >
          Go home
        </Link>
        <Link
          to="/blogs"
          className="link"
        >
          Read the blog
        </Link>
      </p>
    </div>
  );
}
