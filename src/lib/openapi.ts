import { createOpenAPI } from 'fumadocs-openapi/server';
import { versions } from './versions';

/** The OpenAPI file that the product generates from its code. Its CI fails when the file is out of date. */
const openapiUrl = (ref: string) =>
  `https://raw.githubusercontent.com/taskmigo/taskmigo/${ref}/server/apps/web/src/main/resources/static/api/docs/openapi.yaml`;

/** One API reference per documented version, read from the product repository at build time. */
export const openapiByVersion = Object.fromEntries(
  versions.map(({ id, ref }) => [id, createOpenAPI({ input: [openapiUrl(ref)] })]),
);

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export async function openapiSources() {
  const entries = await Promise.all(
    Object.entries(openapiByVersion).map(async ([version, openapi]) => {
      const baseDir = `${version}/developers/api-reference`;
      const files = await openapi.staticSource({
        baseDir,
        groupBy: 'tag',
        meta: true,
        // The operation ids are generated ("list_1"), so take the file name from the summary.
        name(output: { info: { title: string } }) {
          return slug(output.info.title);
        },
      });

      // The generated root folder has no title, and the folder name would read "Api reference".
      for (const file of files.files) {
        if (file.type === 'meta' && file.path === `${baseDir}/meta.json`) file.data.title = 'API reference';
      }

      return [`openapi-${version}`, files];
    }),
  );

  return Object.fromEntries(entries) as Record<
    `openapi-${string}`,
    Awaited<ReturnType<(typeof openapiByVersion)[string]['staticSource']>>
  >;
}
