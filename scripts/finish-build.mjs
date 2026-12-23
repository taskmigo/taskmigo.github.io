// Adds the files that GitHub Pages needs and a prerendered route cannot produce.
import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

const output = '.output/public';
const { latest } = JSON.parse(await readFile('versions.json', 'utf8'));

// GitHub Pages serves 404.html for unknown addresses. The app shell then renders the "not found" page.
await copyFile(`${output}/_shell.html`, `${output}/404.html`);

// A build report that visitors do not need.
await rm(`${output}/pages.json`, { force: true });

// /docs always leads to the latest version.
const target = `/docs/${latest}/`;
await mkdir(`${output}/docs`, { recursive: true });
await writeFile(
  `${output}/docs/index.html`,
  `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Taskmigo docs</title>
    <meta http-equiv="refresh" content="0; url=${target}">
    <link rel="canonical" href="https://taskmigo.github.io${target}">
  </head>
  <body><a href="${target}">Taskmigo docs ${latest}</a></body>
</html>
`,
);
