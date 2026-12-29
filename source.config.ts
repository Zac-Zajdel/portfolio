import { createShikiHighlighter } from 'fumadocs-core/highlight/shiki';
import { rehypeCodeFromHighlighter } from 'fumadocs-core/mdx-plugins/rehype-code.core';
import { defineConfig } from 'fumadocs-mdx/config';
import { createCssVariablesTheme, createHighlighter } from 'shiki';

// Tokens are written as CSS variables, so code blocks follow the active site theme.
const siteTheme = createCssVariablesTheme({
  name: 'site',
  variablePrefix: '--code-',
});

const highlighter = createShikiHighlighter(
  () => createHighlighter({ themes: [siteTheme], langs: [] }),
  { theme: 'site' },
);

export default defineConfig({
  mdxOptions: {
    rehypeCodeOptions: false,
    rehypePlugins: (plugins) => [
      () =>
        rehypeCodeFromHighlighter(
          ({ transformers }) => highlighter.override({ transformers }),
          { icon: false },
        ),
      ...plugins,
    ],
  },
});
