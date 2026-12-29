/** Creates a blog post: `bun new:post`. */
import { existsSync } from 'node:fs';

function ask(question: string) {
  const answer = prompt(question)?.trim();
  if (!answer) {
    console.error('That one is required.');
    process.exit(1);
  }
  return answer;
}

const title = ask('Title:');
const description = ask('Description:');

const slug = title
  .toLowerCase()
  .replace(/['’]/g, '')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');
const path = `content/blogs/${slug}.mdx`;

if (!slug || existsSync(path)) {
  console.error(slug ? `${path} already exists.` : 'Use letters or numbers.');
  process.exit(1);
}

await Bun.write(
  path,
  `---
title: ${JSON.stringify(title)}
description: ${JSON.stringify(description)}
date: ${new Date().toLocaleDateString('en-CA')}
---

## Introduction
`,
);

console.log(`Created ${path}`);
