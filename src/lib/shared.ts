import { createGetUrl } from 'fumadocs-core/source';

export const appName = 'Taskmigo';
export const siteUrl = 'https://taskmigo.github.io';
export const docsRoute = '/docs';
export const docsImageRoute = '/og/docs';

/** Repository of this website. */
export const gitConfig = {
  user: 'taskmigo',
  repo: 'taskmigo.github.io',
  branch: 'main',
};

/** Repository of the product. */
export const productRepository = 'https://github.com/taskmigo/taskmigo';

const getImageUrl = createGetUrl(docsImageRoute);

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, 'image.webp'];

  return { segments, url: getImageUrl(segments, page.locale) };
}
