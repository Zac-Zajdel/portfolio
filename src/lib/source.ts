import { llms, loader } from 'fumadocs-core/source';
import { blog } from '@/lib/collections';

export const source = loader(blog.toFumadocsSource(), { baseUrl: '/blogs' });

export const blogLlms = llms(source, {
  renderPage: async (page) =>
    `# ${page.data.title}\n\n${await page.data.getText('processed')}`,
});
