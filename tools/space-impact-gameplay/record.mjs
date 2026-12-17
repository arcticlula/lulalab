// Serves the game page with the recorder added. Usage: node tools/space-impact-gameplay/record.mjs [port]
import fs from 'node:fs';
import http from 'node:http';
import { GAME_HTML } from './common.mjs';

const port = +(process.argv[2] || 8611);
const recorder = fs.readFileSync(new URL('./recorder.js', import.meta.url), 'utf8');

http.createServer((req, res) => {
  if (req.url !== '/' && !req.url.startsWith('/?')) { res.writeHead(404).end(); return; }
  // read on every request, so a rebuilt game is picked up on reload
  const html = fs.readFileSync(GAME_HTML, 'utf8');
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
  res.end(html + `\n<script>\n${recorder}\n</script>\n`);
}).listen(port, '127.0.0.1', () => console.log(`recorder on http://127.0.0.1:${port}/ (Ctrl+C to stop)`));
