import { createFileRoute, redirect } from '@tanstack/react-router';
import { latestVersion } from '@/lib/versions';

// `scripts/finish-build.mjs` writes the static equivalent for GitHub Pages.
export const Route = createFileRoute('/docs/')({
  beforeLoad: () => {
    throw redirect({ to: '/docs/$', params: { _splat: latestVersion } });
  },
});
