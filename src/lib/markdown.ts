import type { source } from './source';

type Page = ReturnType<typeof source.getPages>[number];
type Json = Record<string, unknown>;
type Operation = { path: string; method: string };
type OpenAPIPageData = {
  getOpenAPIPageProps(): { operations?: Operation[] };
  getSchema(): { bundled: Json };
};

const attribute = (tag: string, name: string) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

/** Replaces the components of a page with plain Markdown. Code blocks stay as they are. */
export function componentsToMarkdown(text: string) {
  return text
    .split(/(^[ \t]*```[\s\S]*?^[ \t]*```[ \t]*$)/m)
    .map((part, index) => {
      if (index % 2 === 1) return part;

      return part
        .replace(/<Screenshot\b[^>]*\/>/g, (tag) => `![${attribute(tag, 'alt')}](${attribute(tag, 'src')}-light.webp)`)
        .replace(/<Card\b([^>]*)>\s*([\s\S]*?)\s*<\/Card>/g, (_, tag: string, body: string) => {
          return `- [${attribute(tag, 'title')}](${attribute(tag, 'href')}): ${body}`;
        })
        .replace(/<Callout\b([^>]*)>\s*([\s\S]*?)\s*<\/Callout>/g, (_, tag: string, body: string) => {
          const title = attribute(tag, 'title');
          return `${title ? `**${title}**\n\n` : ''}${body}`.replace(/^/gm, '> ').replace(/ +$/gm, '');
        })
        .replace(/<Tab\b([^>]*)>/g, (_, tag: string) => `**${attribute(tag, 'value')}**\n`)
        .replace(/^[ \t]*<\/?(?:Steps|Step|Cards|Tabs|Tab)\b[^>]*>[ \t]*$/gm, '')
        .replace(/ \[#[\w-]+\]$/gm, '');
    })
    .join('')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** The part of an OpenAPI document that describes the given operations, with every schema they use. */
function operationsToMarkdown(document: Json, operations: Operation[]) {
  const paths = document.paths as Record<string, Json>;
  const picked: Json = {};
  for (const { path, method } of operations) picked[path] = { ...(picked[path] as Json), [method]: paths[path][method] };

  const components: Record<string, Json> = {};
  const collect = (value: unknown) => {
    for (const [, group, name] of JSON.stringify(value).matchAll(/"#\/components\/([^/"]+)\/([^/"]+)"/g)) {
      const definition = (document.components as Record<string, Json>)[group]?.[name];
      if (!definition || components[group]?.[name]) continue;
      (components[group] ??= {})[name] = definition;
      collect(definition);
    }
  };
  collect(picked);

  const heading = operations.map(({ path, method }) => `\`${method.toUpperCase()} ${path}\``).join('\n');
  return `${heading}\n\n\`\`\`json\n${JSON.stringify({ paths: picked, components }, null, 2)}\n\`\`\``;
}

export async function pageToMarkdown(page: Page) {
  const parts = [`# ${page.data.title} (${page.url})`];
  if (page.data.description) parts.push(page.data.description);

  if (page.type === 'docs') {
    parts.push(componentsToMarkdown(await page.data.getText('processed')));
  } else {
    const data = page.data as unknown as OpenAPIPageData;
    parts.push(operationsToMarkdown(data.getSchema().bundled, data.getOpenAPIPageProps().operations ?? []));
  }

  return parts.join('\n\n');
}
