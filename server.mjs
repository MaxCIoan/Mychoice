import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';

const files = new Map(Object.entries({
  '/activities.js':'text/javascript',
  '/index.html':'text/html; charset=utf-8', '/style.css':'text/css', '/story.js':'text/javascript',
  '/assets/imagery.webp':'image/webp', '/assets/mark.svg':'image/svg+xml', '/assets/ambient.webp':'image/webp',
  '/assets/fork.webp':'image/webp', '/assets/memory.webp':'image/webp', '/assets/project.webp':'image/webp'
}).map(([name,type]) => {
  const file = readFileSync(new URL('.'+name, import.meta.url));
  return [name, {file,type}];
}));

createServer((req,res) => {
  const url = req.url.split('?')[0];
  const page = files.get(url === '/' ? '/index.html' : url);
  if (!page || !['HEAD','GET'].includes(req.method)) {
    res.writeHead(404);
    return res.end();
  }
  res.writeHead(200, {'Content-Type':page.type, 'Cache-Control':'no-store'});
  res.end(req.method === 'HEAD' ? undefined : page.file);
}).listen(Number(process.env.PORT || 4173), process.env.HOST || '127.0.0.1');
