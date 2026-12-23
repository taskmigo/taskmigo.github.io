import { llms, loader } from 'fumadocs-core/source';
import { docs } from './collections';
import { openapiByVersion, openapiSources } from './openapi';
import { pageToMarkdown } from './markdown';
import { docsRoute } from './shared';
import { latestVersion } from './versions';

// Server-only: the API reference is read from the OpenAPI files.
export const source = loader(
  { docs: docs.toFumadocsSource(), ...(await openapiSources()) },
  {
    baseUrl: docsRoute,
    plugins: [openapiByVersion[latestVersion].loaderPlugin()],
  },
);

export const docsLlms = llms(source, { renderPage: pageToMarkdown });

/** Every generated text file. `<page>.md.txt` is the `.md` file as plain text, which every browser shows instead of downloading. */
export async function textFiles() {
  const files = await docsLlms.files();
  return [...files, ...files.filter((file) => file.endsWith('.md')).map((file) => `${file}.txt`)];
}

export async function serveTextFile(path: string) {
  if (!path.endsWith('.md.txt')) return docsLlms.serve(path);

  const markdown = await docsLlms.serve(path.slice(0, -'.txt'.length));
  if (!markdown) return;
  return new Response(await markdown.text(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
