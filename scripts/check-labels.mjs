// Fails when a guide names a button, menu or setting that the interface does not have: pnpm labels:check
import { glob, readFile } from 'node:fs/promises';
import { flattenMessages, readRegistry } from './product.mjs';

// Bold text in the guides that is not in the message file: installed roles, emphasis, and texts of the sign-in page.
const notMessages = new Set(JSON.parse(await readFile('scripts/labels-allowed.json', 'utf8')));

const problems = [];
let count = 0;
for (const { id, documented } of (await readRegistry()).versions) {
  const response = await fetch(`https://raw.githubusercontent.com/taskmigo/taskmigo/${documented}/client/hosts/web/messages/en.json`);
  if (!response.ok) throw new Error(`GitHub answered ${response.status} for the interface texts of ${id}`);
  const texts = flattenMessages(await response.json()).map(([, text]) => text);
  const exact = new Set(texts);
  // "Activate version {version}" matches "Activate version 3" and the bare "Activate version".
  const patterns = texts.filter((text) => /^[^{]+\{\w+\}$/.test(text)).map((text) => text.replace(/\s*\{\w+\}$/, ''));

  for await (const file of glob(`content/docs/${id}/guide/**/*.mdx`)) {
    const text = (await readFile(file, 'utf8')).replace(/```[\s\S]*?```/g, '');
    for (const [, label] of text.matchAll(/\*\*([^*\n]+)\*\*/g)) {
      count += 1;
      if (exact.has(label) || notMessages.has(label) || patterns.some((pattern) => label === pattern)) continue;
      problems.push(`${file}: "${label}" is not a text of the interface`);
    }
  }
}

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`Checked ${count} labels.`);
