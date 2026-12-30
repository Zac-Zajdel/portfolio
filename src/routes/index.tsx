import { createFileRoute, Link } from '@tanstack/react-router';
import { DecryptedText } from '@/components/decrypted-text';
import { LiveScene } from '@/components/hunt/live-scene';
import { OpportunitiesLink } from '@/components/opportunities-link';
import { Portrait } from '@/components/portrait';
import { PostList } from '@/components/post-list';
import { SocialLinks } from '@/components/social-links';
import { getPosts } from '@/lib/posts';
import { pageHead, site } from '@/lib/site';
import { useTheme } from '@/lib/themes';

export const Route = createFileRoute('/')({
  loader: () => getPosts(),
  head: () => pageHead({ path: '/' }),
  component: Home,
});

function Home() {
  const posts = Route.useLoaderData();
  const isAlien = useTheme() === 'close-encounter';

  return (
    <>
      <section className="border-b">
        <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto] items-center gap-x-4 px-4 pt-8 sm:px-6 sm:pt-12 md:gap-x-16">
          <div>
            <h1 className="display-[clamp(2.75rem,6vw,4.5rem)]">
              {isAlien ? (
                <DecryptedText
                  text={site.name}
                  active
                  alien
                />
              ) : (
                site.name
              )}
            </h1>
            <p className="mt-2 text-muted sm:text-xl">{site.role}</p>
          </div>
          <div className="flex flex-col items-center gap-4 md:row-span-2">
            <Portrait
              className="size-24 md:size-48"
              sizes="(min-width: 48rem) 12rem, 6rem"
            />
            <OpportunitiesLink className="hidden md:block" />
          </div>
          <div className="max-md:col-span-2">
            <div className="mt-6 max-w-measure space-y-4 text-lg leading-relaxed">
              <p>
                I lead the engineering team behind the core platform at Rimsys,
                which billion-dollar medtech manufacturers use to get their
                products to market. I’ve spent more than seven years building
                software across the full stack.
              </p>
              <p>
                I’m from Pittsburgh and live in Dallas now. Away from work, I
                like to touch grass, watch movies, and root for the Steelers. If
                you’d like to talk about a role or a project,{' '}
                <a
                  href={`mailto:${site.email}`}
                  className="link"
                >
                  send me an email
                </a>
                .
              </p>
            </div>
            <div className="mt-4 -ml-2.5">
              <SocialLinks />
            </div>
          </div>
        </div>
        <LiveScene />
      </section>

      <div className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <section>
          <div className="mb-6 flex items-baseline justify-between gap-4">
            <h2 className="display-[2.25rem]">Latest posts</h2>
            <Link
              to="/blogs"
              className="font-medium link"
            >
              See all posts
            </Link>
          </div>
          <PostList posts={posts.slice(0, 3)} />
        </section>
      </div>
    </>
  );
}
