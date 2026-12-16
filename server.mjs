import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';

const files = new Map(Object.entries({
  '/memories.js':'text/javascript',
  '/index.html':'text/html; charset=utf-8', '/experience.js':'text/javascript', '/experience.css':'text/css',
  '/activities.js':'text/javascript', '/style.css':'text/css', '/story.js':'text/javascript',
  '/fluguessr.mp4':'video/mp4', '/assets/fluguessr.mp4':'video/mp4',
  '/assets/fluguessr.webm':'video/webm', '/Screen.png':'image/png',
  '/assets/imagery.webp':'image/webp', '/assets/mark.svg':'image/svg+xml', '/assets/ambient.webp':'image/webp',
  '/assets/fork.webp':'image/webp', '/assets/memory.webp':'image/webp', '/assets/project.webp':'image/webp',
  '/assets/cursor.svg':'image/svg+xml'
}));

export const server = createServer(async (req, res) => {
  const path = req.url.split('?')[0];
  const name = path === '/' ? '/index.html' : path;
  const type = files.get(name);
  if (!type || !['HEAD','GET'].includes(req.method)) {
    res.writeHead(404);
    return res.end();
  }
  const file = new URL('.'+name, import.meta.url);
  const info = await stat(file).catch(() => null);
  if (!info) {
    res.writeHead(404);
    return res.end();
  }
  const { size } = info;
  const headers = { 'Content-Type': type, 'Cache-Control': 'no-store' };
  const media = type.startsWith('video/');
  if (media) headers['Accept-Ranges'] = 'bytes';
  const range = media && req.headers.range;
  let start = 0, end = size - 1;
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (match) {
      start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
      if (match[1] && match[2]) end = Math.min(end, Number(match[2]));
    }
    if (!match || start > end) {
      res.writeHead(416, { 'Content-Range': `bytes */${size}` });
      return res.end();
    }
    headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
  }
  res.writeHead(range ? 206 : 200, { ...headers, 'Content-Length': end - start + 1 });
  if (req.method === 'HEAD' || !size) return res.end();
  const stream = createReadStream(file, { start, end });
  stream.on('error', () => res.destroy());
  res.on('close', () => stream.destroy());
  stream.pipe(res);
});

server.listen(Number(process.env.PORT ?? 4173), process.env.HOST || '127.0.0.1', () => {
  const { address, port } = server.address();
  console.log(`Afterglow preview at http://${address}:${port}/`);
});
