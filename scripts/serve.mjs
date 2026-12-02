import http from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';

const root = path.resolve('out');
const port = Number(process.env.PORT || 3000);
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript', '.json': 'application/json', '.txt': 'text/plain', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.pdf': 'application/pdf', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
try { await stat(path.join(root, 'index.html')); } catch { console.error('Run npm run build before npm start.'); process.exit(1); }
http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url || '/', 'http://localhost');
    let filename = path.resolve(root, `.${decodeURIComponent(url.pathname)}`);
    if (filename !== root && !filename.startsWith(root + path.sep)) throw new Error('Invalid path');
    let info = await stat(filename);
    if (info.isDirectory()) {
      if (!url.pathname.endsWith('/')) {
        response.writeHead(308, { Location: url.pathname + '/' + url.search });
        response.end(); return;
      }
      filename = path.join(filename, 'index.html');
      info = await stat(filename);
    }
    if (!info.isFile()) throw new Error('Not a file');

    const { size } = info;
    const headers = {
      'Content-Type': mime[path.extname(filename)] || 'application/octet-stream',
      'Content-Length': size,
      'Accept-Ranges': 'bytes',
    };
    let range;
    // Single byte ranges are enough for seeking. Without a validator, If-Range uses the full response.
    const match = request.method === 'GET' && !request.headers['if-range'] &&
      /^bytes=(\d*)-(\d*)$/i.exec(request.headers.range || '');
    if (match && (match[1] || match[2])) {
      const [, first, last] = match;
      const start = first ? Number(first) : Math.max(0, size - Number(last));
      const end = first && last ? Math.min(Number(last), size - 1) : size - 1;
      if (start > end) {
        response.writeHead(416, { 'Accept-Ranges': 'bytes', 'Content-Range': `bytes */${size}`, 'Content-Length': 0 });
        response.end();
        return;
      }
      range = { start, end };
      headers['Content-Length'] = end - start + 1;
      headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
    }

    response.writeHead(range ? 206 : 200, headers);
    if (request.method === 'HEAD') {
      response.end();
      return;
    }
    await pipeline(createReadStream(filename, range), response);
  } catch {
    if (response.destroyed || response.headersSent) {
      response.destroy();
      return;
    }
    response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    response.end(await readFile(path.join(root, '404.html')));
  }
}).listen(port, '127.0.0.1', () => console.log(`Local: http://127.0.0.1:${port}`));
