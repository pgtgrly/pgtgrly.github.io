/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
const KIND = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
export function serve(site) {
  const kept = new Map();
  const server = http.createServer((q, a) => {
    let at = path.normalize(site + decodeURIComponent(q.url.split(/[?#]/)[0]));
    if (fs.existsSync(at) && fs.statSync(at).isDirectory()) at += '/index.html';
    if (!at.startsWith(site) || !fs.existsSync(at)) { a.writeHead(404); return a.end(); }
    let r = kept.get(at);
    if (!r) {
      let body = fs.readFileSync(at); const end = path.extname(at), head = { 'content-type': KIND[end] ?? 'application/octet-stream', 'cache-control': 'max-age=600' };
      if (end === '.html') body = Buffer.from(body.toString().replace(/https:\/\/www\.googletagmanager\.com\/[^"' <]+/g, 'data:text/javascript,'));
      if (/html|js|css|json|svg/.test(end)) { body = zlib.gzipSync(body); head['content-encoding'] = 'gzip'; }
      kept.set(at, (r = { body, head }));
    }
    a.writeHead(200, r.head); a.end(r.body);
  });
  return new Promise((go) => server.listen(0, '127.0.0.1', () => go('http://127.0.0.1:' + server.address().port)));
}
