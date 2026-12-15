import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(process.env.TRAIL_DB || 'trails.sqlite');
db.exec('CREATE TABLE IF NOT EXISTS routes (code TEXT PRIMARY KEY, visits INTEGER NOT NULL)');
const save = db.prepare('INSERT INTO routes VALUES (?,1) ON CONFLICT(code) DO UPDATE SET visits=visits+1');
const totals = db.prepare(`SELECT SUM(visits) total,
  SUM(CASE WHEN code LIKE 'm%' THEN visits ELSE 0 END) memory,
  SUM(CASE WHEN code LIKE '%r' THEN visits ELSE 0 END) real,
  SUM(CASE WHEN code LIKE '%f' THEN visits ELSE 0 END) fictional FROM routes`);

const files = new Map(Object.entries({
  '/index.html':'text/html; charset=utf-8', '/style.css':'text/css', '/story.js':'text/javascript',
  '/assets/mark.svg':'image/svg+xml', '/assets/ambient.webp':'image/webp',
  '/assets/fork.webp':'image/webp', '/assets/memory.webp':'image/webp', '/assets/project.webp':'image/webp'
}).map(([name,type]) => {
  let file = readFileSync(new URL('.'+name, import.meta.url));
  if (name === '/index.html') file = file.toString().replace('<body>', '<body data-poll="true">');
  return [name, {file,type}];
}));

createServer(async (req,res) => {
  const end = (status, data='', type='text/plain') => {
    res.writeHead(status, {'Content-Type':type, 'Cache-Control':'no-store'});
    res.end(data);
  };
  try {
    const url = req.url.split('?')[0];
    const page = files.get(url === '/' ? '/index.html' : url);
    if (page && req.method === 'GET') return end(200,page.file,page.type);
    if (url !== '/api/trails') return end(404);
    if (req.method === 'POST') {
      if (req.headers['content-type'] !== 'application/json') return end(415);
      if (req.headers['sec-fetch-site'] === 'cross-site') return end(403);
      let body = '';
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 64) return end(413);
      }
      const code = JSON.parse(body)?.code;
      if (typeof code !== 'string' || !/^[mp](?:[abcs][abc][abcs]|[abs])[rfs]$/.test(code)) return end(400);
      save.run(code);
    } else if (req.method !== 'GET') return end(405);
    const stats = totals.get();
    end(200, JSON.stringify(stats.total >= 5 ? stats : {}), 'application/json');
  } catch (error) {
    end(error instanceof SyntaxError ? 400 : 500);
  }
}).listen(Number(process.env.PORT || 4173), process.env.HOST || '127.0.0.1');
