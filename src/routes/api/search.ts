import { createFileRoute } from '@tanstack/react-router';
import { createFromSource } from 'fumadocs-core/search/server';
import { source } from '@/lib/source';

const server = createFromSource(source, {
  async buildIndex(page) {
    const { structuredData } = page.data;

    return {
      id: page.url,
      url: page.url,
      title: page.data.title ?? '',
      description: page.data.description,
      structuredData: typeof structuredData === 'function' ? await structuredData() : structuredData,
      // The version, so that a search stays within the docs that the reader has open.
      tag: page.slugs[0],
    };
  },
});

export const Route = createFileRoute('/api/search')({
  server: {
    handlers: {
      GET: () => server.staticGET(),
    },
  },
});
