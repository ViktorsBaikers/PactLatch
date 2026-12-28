// Static server over the built preview, bound to the loopback interface of the runner. CI only.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.wasm': 'application/wasm',
};

export async function serve(dir) {
  const dist = path.resolve(dir);
  const server = http.createServer((req, res) => {
    let rel = '/\0';
    try {
      rel = decodeURIComponent(new URL(req.url, 'http://preview').pathname);
    } catch {
      // an undecodable path is answered as not found
    }
    const file = path.join(dist, rel, rel.endsWith('/') ? 'index.html' : '');
    // path.join resolves "..", so anything that leaves the build folder fails the prefix test
    if (rel.includes('\0') || !file.startsWith(dist + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404, { 'content-type': 'text/plain' }).end('not found');
      return;
    }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((ready) => server.listen(0, '127.0.0.1', ready));
  return { origin: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}
