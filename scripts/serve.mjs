import { createServer } from 'node:http';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, headers } from './build.mjs';

const types = {
  '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg', '.mp4': 'video/mp4',
};

export function previewServer(files) {
  return createServer((req, res) => {
    if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    const path = req.url.split('?')[0];
    if (path === '/en' || path === '/en/index.html') return res.writeHead(308, { Location: '/en/' }).end();
    if (path === '/index.html') return res.writeHead(308, { Location: '/' }).end();
    const file = path.endsWith('/') ? `${path}index.html` : path;
    const found = files.has(file) && file !== '/_headers';
    const key = found ? file : '/404.html';
    let data = files.get(key);
    let status = found ? 200 : 404;
    const out = { ...headers, 'Content-Type': types[extname(key)] };
    if (key.endsWith('.mp4')) {
      out['Accept-Ranges'] = 'bytes';
      const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
      if (range && req.method === 'GET') {
        const start = Number(range[1]);
        const end = range[2] ? Math.min(Number(range[2]), data.length - 1) : data.length - 1;
        if (start > end) return res.writeHead(416, { 'Content-Range': `bytes */${data.length}` }).end();
        out['Content-Range'] = `bytes ${start}-${end}/${data.length}`;
        data = data.subarray(start, end + 1);
        status = 206;
      }
    }
    res.writeHead(status, { ...out, 'Content-Length': data.length });
    res.end(req.method === 'HEAD' ? undefined : data);
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 4173);
  const server = previewServer(await build());
  server.listen(port, '127.0.0.1', () => console.log(`Otter preview: http://127.0.0.1:${server.address().port}/`));
}
