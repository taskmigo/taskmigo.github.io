// Shared by the scripts that compare this site with a checkout of the product.
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

/** The product checkout: next to this repository, or at TASKMIGO_DIR. */
export const productDir = resolve(process.env.TASKMIGO_DIR ?? '../taskmigo');

export function git(...args) {
  return execFileSync('git', ['-C', productDir, ...args], { encoding: 'buffer', maxBuffer: 1 << 28 });
}

export async function readRegistry() {
  return JSON.parse(await readFile('versions.json', 'utf8'));
}

/** The version named on the command line, or the latest one. */
export function pickVersion(registry, id = registry.latest) {
  const version = registry.versions.find((entry) => entry.id === id);
  if (!version) throw new Error(`versions.json has no ${id}.`);
  return version;
}

/** Fetches the branch or tag of a version and returns its commit. */
export function fetchRevision({ ref }) {
  git('fetch', '--quiet', 'origin', ref);
  return git('rev-parse', 'FETCH_HEAD^{commit}').toString().trim();
}

/** Every text of the interface, by its key. */
export function flattenMessages(messages, prefix = '') {
  return Object.entries(messages).flatMap(([key, value]) =>
    typeof value === 'object' ? flattenMessages(value, `${prefix}${key}.`) : [[`${prefix}${key}`, value]],
  );
}
