// Copies the approved screenshots that the pages use from the product: pnpm sync:screens [version]
import { glob, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fetchRevision, git, pickVersion, readRegistry } from './product.mjs';

const version = pickVersion(await readRegistry(), process.argv[2]);
const revision = fetchRevision(version);
const directory = `public/images/${version.id}`;

const wanted = new Map();
for await (const file of glob(`content/docs/${version.id}/**/*.mdx`)) {
  for (const [tag, name] of (await readFile(file, 'utf8')).matchAll(/<Screenshot\b[^>]*?\/images\/v\d+\/([\w-]+)[^>]*>/g)) {
    wanted.set(name, tag.includes('lightOnly') ? ['light'] : ['light', 'dark']);
  }
}

const available = new Set(git('ls-tree', '-r', '--name-only', revision, 'docs/design/screens').toString().split('\n'));
const images = [];
const missing = [];
for (const [name, themes] of wanted) {
  for (const theme of themes) {
    const source = `docs/design/screens/${name}/desktop-${theme}.webp`;
    if (available.has(source)) images.push([`${directory}/${name}-${theme}.webp`, git('show', `${revision}:${source}`)]);
    else missing.push(source);
  }
}
if (missing.length > 0) {
  console.error(`The product has no ${missing.join(', ')}. If only the dark image is missing, add lightOnly to the Screenshot.`);
  process.exit(1);
}
await rm(directory, { recursive: true, force: true });
await mkdir(directory, { recursive: true });
for (const [path, content] of images) await writeFile(path, content);
console.log(`Copied ${images.length} images of ${wanted.size} screens from ${revision.slice(0, 10)}.`);
