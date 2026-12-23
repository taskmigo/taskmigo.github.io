// Serves the static build the way GitHub Pages does: folder index files, a trailing slash redirect and 404.html.
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const root = '.output/public';
const port = Number(process.env.PORT ?? 4173);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};
const kind = async (path) => {
  const info = await stat(path).catch(() => undefined);
  return info?.isDirectory() ? 'folder' : info?.isFile() ? 'file' : undefined;
};

createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  let file = join(root, normalize(decodeURIComponent(pathname)));
  let status = 200;

  if ((await kind(file)) === 'folder') {
    if (!pathname.endsWith('/')) return response.writeHead(301, { location: `${pathname}/` }).end();
    file = join(file, 'index.html');
  }
  if ((await kind(file)) !== 'file') {
    file = join(root, '404.html');
    status = 404;
  }

  response.writeHead(status, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(response);
}).listen(port, () => console.log(`http://localhost:${port}`));
