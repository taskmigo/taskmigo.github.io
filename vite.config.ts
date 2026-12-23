import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import react from '@vitejs/plugin-react';
import { fumadocsMdx } from 'fumadocs-mdx/vite';
import { nitro } from 'nitro/vite';
import { defineConfig, runnerImport } from 'vite';
import { getPageImageUrl, siteUrl } from './src/lib/shared.ts';

const { source, docsLlms } = (
  await runnerImport<typeof import('./src/lib/source.ts')>('./src/lib/source.ts', {
    plugins: [fumadocsMdx()],
    resolve: { tsconfigPaths: true },
  })
).module;
const pages = source.getPages();

export default defineConfig({
  server: {
    port: 3000,
  },
  plugins: [
    fumadocsMdx(),
    tailwindcss(),
    tanstackStart({
      spa: {
        enabled: true,
        prerender: { enabled: true, crawlLinks: false },
        // The app shell is written separately from the landing page, which "/" would otherwise replace.
        maskPath: '/404',
      },
      // Every page is listed below, so links are checked by `pnpm links:check` instead of crawled.
      prerender: { enabled: true, crawlLinks: false },
      sitemap: { enabled: true, host: siteUrl },
      pages: [
        { path: '/' },
        // Listed explicitly: a page must be built even when no other page links to it.
        ...pages.map((page) => ({ path: page.url })),
        { path: '/api/search', sitemap: { exclude: true } },
      ],
    }),
    react(),
    nitro({
      prerender: {
        // TanStack Start prerenders responses as text, which breaks images, and requests files with a trailing slash.
        routes: [...pages.map((page) => getPageImageUrl(page).url), ...(await docsLlms.files())],
      },
    }),
  ],
  resolve: {
    tsconfigPaths: true,
    alias: {
      tslib: 'tslib/tslib.es6.js',
    },
  },
});
