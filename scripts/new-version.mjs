// Starts the docs of a new major version from the latest one: pnpm version:new v1 1.0.0 v1.0.0
import { cp, glob, readFile, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const [id, product, ref] = process.argv.slice(2);
if (!/^v\d+$/.test(id ?? '') || !product || !ref) {
  console.error('Usage: pnpm version:new <version> <product version> <branch or tag>, for example: pnpm version:new v1 1.0.0 v1.0.0');
  process.exit(1);
}

const registry = JSON.parse(await readFile('versions.json', 'utf8'));
const from = registry.latest;
if (await stat(`content/docs/${id}`).catch(() => undefined)) {
  console.error(`content/docs/${id} already exists.`);
  process.exit(1);
}

await cp(`content/docs/${from}`, `content/docs/${id}`, { recursive: true });
await cp(`public/images/${from}`, `public/images/${id}`, { recursive: true });

// Links and images of the copy stay within the new version.
for await (const file of glob('**/*.{md,mdx,json}', { cwd: `content/docs/${id}` })) {
  const path = join('content/docs', id, file);
  const text = await readFile(path, 'utf8');
  await writeFile(
    path,
    text.replaceAll(`/docs/${from}/`, `/docs/${id}/`).replaceAll(`/images/${from}/`, `/images/${id}/`),
  );
}
const metaPath = `content/docs/${id}/meta.json`;
const meta = JSON.parse(await readFile(metaPath, 'utf8'));
await writeFile(metaPath, `${JSON.stringify({ ...meta, title: id, description: `Taskmigo ${product}` }, null, 2)}\n`);

registry.versions.unshift({ id, product, ref, documented: registry.versions.find((version) => version.id === from).documented });
registry.latest = id;
await writeFile('versions.json', `${JSON.stringify(registry, null, 2)}\n`);

console.log(`Created ${id} from ${from} and made it the latest version.
Next: update the text in content/docs/${id}. If the "ref" of ${from} in versions.json is a branch, change it to the last tag of ${from}.`);
