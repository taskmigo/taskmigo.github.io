// Copies the OpenAPI file of a product revision: pnpm openapi:sync v0 [git ref]
import { readFile, writeFile } from 'node:fs/promises';

const [id, ref = 'next'] = process.argv.slice(2);
const { versions } = JSON.parse(await readFile('versions.json', 'utf8'));
if (!versions.some((version) => version.id === id)) {
  console.error(`Usage: pnpm openapi:sync <${versions.map((version) => version.id).join('|')}> [git ref]`);
  process.exit(1);
}

const path = 'server/apps/web/src/main/resources/static/api/docs/openapi.yaml';
const response = await fetch(`https://raw.githubusercontent.com/taskmigo/taskmigo/${ref}/${path}`);
if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${ref}`);
await writeFile(`openapi/${id}.yaml`, await response.text());
console.log(`Updated openapi/${id}.yaml from ${ref}.`);
