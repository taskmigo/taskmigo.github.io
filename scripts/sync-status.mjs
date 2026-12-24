// Lists what changed in the product since the docs were last brought up to date: pnpm sync:status [version]
import { glob, readFile } from 'node:fs/promises';
import { fetchRevision, flattenMessages, git, pickVersion, readRegistry } from './product.mjs';

const version = pickVersion(await readRegistry(), process.argv[2]);
const from = version.documented;
const to = fetchRevision(version);
const lines = (...args) => git(...args).toString().split('\n').filter(Boolean);
const section = (title, items) => console.log(`\n## ${title}\n${items.length ? items.map((item) => `- ${item}`).join('\n') : 'None'}`);

console.log(`${version.id}: documented ${from.slice(0, 10)}, ${version.ref} is at ${to.slice(0, 10)}`);
section('Merged pull requests', lines('log', '--first-parent', '--format=%s', `${from}..${to}`));

// The places that decide what people see, may do, or have to configure.
const sources = [
  'docs/product', 'docs/architecture', 'docs/runbooks', 'docs/engineering/local-setup-wsl2.md', 'CONTRIBUTING.md',
  'helm', 'compose.yaml', 'mise.toml', 'server/apps/*/src/main/resources/*', ':!server/apps/web/src/main/resources/static',
];
section('Changed specifications, settings and installed data', lines('diff', '--name-status', from, to, '--', ...sources));

const messagesPath = 'client/hosts/web/messages/en.json';
const [before, after] = [from, to].map((revision) => new Map(flattenMessages(JSON.parse(git('show', `${revision}:${messagesPath}`)))));
section('Changed or removed interface texts', [...before].flatMap(([key, text]) => {
  if (!after.has(key)) return [`${key}: "${text}" was removed`];
  return after.get(key) === text ? [] : [`${key}: "${text}" is now "${after.get(key)}"`];
}));
const added = [...after.keys()].filter((key) => !before.has(key)).map((key) => key.split('.')[0]);
section('Areas with new interface texts', [...new Set(added)].map((area) => `${area} (${added.filter((name) => name === area).length})`));

const openapi = 'server/apps/web/src/main/resources/static/api/docs/openapi.yaml';
const summaries = (revision) => new Set(git('show', `${revision}:${openapi}`).toString().match(/^      summary: .+$/gm)?.map((line) => line.trim().slice(9)));
const [oldApi, newApi] = [summaries(from), summaries(to)];
section('New API operations', [...newApi].filter((name) => !oldApi.has(name)));
section('Removed or renamed API operations', [...oldApi].filter((name) => !newApi.has(name)));

const used = new Set();
for await (const file of glob(`content/docs/${version.id}/**/*.mdx`)) {
  for (const [, name] of (await readFile(file, 'utf8')).matchAll(/images\/v\d+\/([\w-]+)/g)) used.add(name);
}
const screens = (filter) => [...new Set(lines('diff', '--name-only', `--diff-filter=${filter}`, from, to, '--', 'docs/design/screens').map((path) => path.split('/')[3]))];
section('Screenshots on this site that changed', screens('MD').filter((name) => used.has(name)));
section('New screens', screens('A').filter((name) => !used.has(name)));
