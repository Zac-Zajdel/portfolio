import { Link } from '@tanstack/react-router';
import type { MDXComponents, MDXProps } from 'mdx/types';
import { type ComponentProps, type ComponentType, useRef } from 'react';
import { CopyButton } from '@/components/copy-button';

function Anchor({ href = '', children, ...props }: ComponentProps<'a'>) {
  if (href.startsWith('/')) {
    return (
      <Link
        to={href}
        className="link"
      >
        {children}
      </Link>
    );
  }

  const external = /^https?:/.test(href);
  return (
    <a
      href={href}
      className="link"
      {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
      {...props}
    >
      {children}
    </a>
  );
}

/** A heading that links to itself, so any section can be shared. */
function heading(Tag: 'h2' | 'h3' | 'h4') {
  return function Heading({ id, children, ...props }: ComponentProps<'h2'>) {
    return (
      <Tag
        id={id}
        {...props}
      >
        {id ? <a href={`#${id}`}>{children}</a> : children}
      </Tag>
    );
  };
}

function CodeBlock({ title, children }: ComponentProps<'pre'>) {
  const ref = useRef<HTMLPreElement>(null);

  return (
    <figure className="rounded-theme border bg-surface">
      <figcaption className="flex h-10 items-center justify-between border-b pr-1 pl-5 font-mono text-xs text-muted">
        <span className="truncate">{title}</span>
        <CopyButton getText={() => ref.current?.textContent ?? ''} />
      </figcaption>
      <pre
        ref={ref}
        // Long lines scroll sideways, so the block has to be reachable by keyboard.
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
      >
        {children}
      </pre>
    </figure>
  );
}

const components = {
  a: Anchor,
  h2: heading('h2'),
  h3: heading('h3'),
  h4: heading('h4'),
  pre: CodeBlock,
} satisfies MDXComponents;

/** A post's content, drawn with the site's own links, headings and code blocks. */
export function PostBody({ Content }: { Content: ComponentType<MDXProps> }) {
  return (
    <div className="prose">
      <Content components={components} />
    </div>
  );
}
