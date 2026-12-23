// Fails when a built page links to a page, file or heading that does not exist.
import { glob, readFile, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const root = '.output/public';
const exists = (path) => stat(path).then((info) => info.isFile(), () => false);
const pages = new Map();
for await (const file of glob('**/*.html', { cwd: root })) {
  if (file === '404.html' || file === '_shell.html') continue;
  const html = await readFile(join(root, file), 'utf8');
  pages.set(file, {
    ids: new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])),
    links: new Set([...html.matchAll(/<(?:a|img)\b[^>]*?\s(?:href|src)="([^"]+)"/g)].map((match) => match[1])),
  });
}

const problems = [];
for (const [file, { links }] of pages) {
  const base = `http://site/${file === 'index.html' ? '' : `${dirname(file)}/`}`;
  for (const link of links) {
    const url = new URL(link.replaceAll('&amp;', '&'), base);
    if (url.host !== 'site') continue;
    const path = decodeURIComponent(url.pathname).replace(/^\/|\/$/g, '');
    const target = pages.get(join(path, 'index.html'));
    if (!target && !(await exists(join(root, path)))) problems.push(`${file}: ${link} does not exist`);
    else if (target && url.hash && !target.ids.has(decodeURIComponent(url.hash.slice(1))))
      problems.push(`${file}: ${link} has no such heading`);
  }
}

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`Checked the links of ${pages.size} pages.`);
