import { llms, loader } from 'fumadocs-core/source';
import { docs } from './collections';
import { openapiByVersion, openapiSources } from './openapi';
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

export const docsLlms = llms(source, {
  renderPage: async (page) => {
    const heading = `# ${page.data.title} (${page.url})`;
    if (page.type !== 'docs') return `${heading}\n\n${page.data.description ?? ''}`;

    return `${heading}\n\n${await page.data.getText('processed')}`;
  },
});
