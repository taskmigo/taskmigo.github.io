import { createFileRoute } from '@tanstack/react-router';
import { NotFound } from '@/components/not-found';

// The prerendered app shell of this route becomes 404.html, see `scripts/finish-build.mjs`.
export const Route = createFileRoute('/404')({
  component: NotFound,
});
