import { createFileRoute } from '@tanstack/react-router';
import { blogLlms } from '@/lib/source';

export const Route = createFileRoute('/llms-full.txt')({
  server: {
    handlers: {
      GET: async () =>
        (await blogLlms.serve('/llms-full.txt')) ??
        new Response(null, { status: 404 }),
    },
  },
});
