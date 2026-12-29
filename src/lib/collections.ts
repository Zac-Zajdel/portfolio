import { pageSchema } from 'fumadocs-core/source/schema';
import { defineDocs } from 'fumadocs-mdx/macro';
import { z } from 'zod';

const toDay = (date: Date) => date.toISOString().slice(0, 10);

export const blog = defineDocs({
  dir: 'content/blogs',
  docs: {
    schema: pageSchema.extend({
      description: z.string(),
      // Kept inline: a schema outside this call would ship Zod to the browser.
      date: z.coerce.date().transform(toDay),
      updated: z.coerce.date().transform(toDay).optional(),
    }),
    postprocess: { includeProcessedMarkdown: true },
  },
});

/** Post content for the browser. Kept apart from `source`, which is server-only. */
export const blogClient = blog.client();
