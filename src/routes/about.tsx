import { createFileRoute } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { NowPlaying } from '@/components/now-playing';
import { Portrait } from '@/components/portrait';
import { pageHead } from '@/lib/site';
import { stack } from '@/lib/stack';

export const Route = createFileRoute('/about')({
  head: () =>
    pageHead({
      path: '/about',
      title: 'About',
      description:
        'Zac Zajdel is a full-stack software engineer from Pittsburgh, now living in Dallas.',
    }),
  component: About,
});

function About() {
  return (
    <div className="mx-auto max-w-6xl space-y-20 px-4 pt-14 sm:px-6 sm:pt-20">
      <section className="grid gap-10 md:grid-cols-[1fr_20rem] md:gap-16">
        <div>
          <h1 className="display-[clamp(3rem,8vw,5rem)]">About me</h1>
          <div className="mt-6 max-w-measure space-y-5 text-lg leading-relaxed">
            <p>
              I’m a senior full-stack engineer with more than seven years of
              experience building and running production software. At Rimsys, I
              lead the engineering team behind our core platform, which six of
              the world’s top 12 medical device manufacturers use to get their
              products to market.
            </p>
            <p>
              I work across the whole stack, from architecture and databases to
              the interface. I build features from start to finish and support
              them once they’re live. I also use AI agents to take on large
              projects quickly, with the testing to back them up.
            </p>
            <p>
              I’m originally from Pittsburgh and now live in Dallas. Outside of
              work, I like to touch grass, watch movies, and root for the
              Steelers.{' '}
              <span
                role="img"
                aria-label="black and gold hearts"
              >
                🖤💛
              </span>
            </p>
          </div>
        </div>
        <div className="space-y-5">
          <Portrait
            className="mx-auto size-48 md:size-56"
            sizes="(min-width: 48rem) 14rem, 12rem"
          />
          <NowPlaying />
        </div>
      </section>

      <section>
        <h2 className="display-[2.25rem]">Experience</h2>
        <div className="mt-6 border-t pt-6">
          <h3 className="text-xl font-semibold">
            Senior Full-Stack Software Engineer,{' '}
            <a
              href="https://www.rimsys.io/"
              target="_blank"
              rel="noopener noreferrer"
              className="link"
            >
              Rimsys
            </a>
          </h3>
          <ol className="mt-6">
            <TimelineItem
              title="Leading the team"
              date="Present"
            >
              I lead the engineering team behind our core platform. I help
              organize project initiatives, manage releases and clear blockers
              so the work keeps moving. I’m still hands-on in the codebase too,
              designing and shipping features with AI agents as part of my
              workflow.
            </TimelineItem>
            <TimelineItem title="Rewriting the frontend, from Nuxt 2 to Nuxt 4">
              I rewrote more than 150 pages in three days by running multiple AI
              agents in parallel and validating their work along the way with
              Playwright. The new frontend follows accessibility best practices,
              ships significantly less JavaScript, loads faster, and scores
              higher in Lighthouse.
            </TimelineItem>
            <TimelineItem
              title="Joined Rimsys"
              date={<time dateTime="2020-01">January 2020</time>}
            />
          </ol>
        </div>
      </section>

      <section>
        <h2 className="display-[2.25rem]">Tools I work with</h2>
        <dl className="mt-6 border-t">
          {stack.map(({ group, tools }) => (
            <div
              key={group}
              className="grid gap-2 border-b py-4 md:grid-cols-[14rem_1fr]"
            >
              <dt className="text-muted">{group}</dt>
              <dd>
                <ul className="flex flex-wrap gap-x-6 gap-y-2">
                  {tools.map(({ name, url, Icon }) => (
                    <li key={name}>
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center gap-2 font-medium hover:text-accent"
                      >
                        <Icon
                          className="size-4.5 text-muted group-hover:text-accent"
                          aria-hidden
                        />
                        {name}
                      </a>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}

/** One stop on the timeline. The last one ends the line with an open dot. */
function TimelineItem({
  title,
  date,
  children,
}: {
  title: string;
  date?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <li className="group relative pb-7 pl-8 last:pb-0 md:ml-34">
      <span
        aria-hidden
        className="absolute top-2 left-1.25 h-full w-0.5 bg-line group-last:hidden"
      />
      <span
        aria-hidden
        className="absolute top-2 left-0 size-3 rounded-full border-2 border-accent bg-accent group-last:bg-bg"
      />
      {date && (
        <p className="mb-1 text-muted md:absolute md:right-full md:mb-0 md:w-34">
          {date}
        </p>
      )}
      <h4 className="text-lg font-semibold">{title}</h4>
      {children && (
        <p className="mt-1 leading-relaxed text-pretty">{children}</p>
      )}
    </li>
  );
}
