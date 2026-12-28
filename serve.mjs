/* A small file server for development and tests: node serve.mjs [folder] [port] */
import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.webp': 'image/webp', '.png': 'image/png', '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };

export const serve = (dir, port) =>
  new Promise((done, fail) => {
    const root = resolve(dir);
    const s = createServer((q, r) => {
      let p;
      try {
        p = normalize(join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)));
        if (!p.startsWith(root)) throw new Error('outside');
        if (statSync(p).isDirectory()) p = join(p, 'index.html');
        statSync(p);
      } catch {
        return r.writeHead(404).end();
      }
      r.writeHead(200, { 'Content-Type': TYPES[extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      createReadStream(p).pipe(r);
    });
    s.once('error', fail);
    s.listen(port, 'localhost', () => done(s));
  });

if (process.argv[1]?.endsWith('serve.mjs')) {
  const [dir = 'dist', port = '5177'] = process.argv.slice(2);
  await serve(dir, +port);
  console.log(`http://localhost:${port}`);
}
