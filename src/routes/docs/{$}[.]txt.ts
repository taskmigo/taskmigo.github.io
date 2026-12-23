import { createFileRoute } from '@tanstack/react-router';
import { serveTextFile } from '@/lib/source';

export const Route = createFileRoute('/docs/{$}.txt')({
  server: {
    handlers: {
      GET: async ({ request }) =>
        (await serveTextFile(new URL(request.url).pathname)) ??
        new Response(null, { status: 404 }),
    },
  },
});
