// Shared by the scripts here: the game logic for Node, and a headless Chrome driven over CDP.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

export const GAME_HTML = fileURLToPath(new URL('../../public/space-impact/component/index.html', import.meta.url));
export const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

/** the game's logic section (sprite tables up to the framebuffer code), run in a sandbox with the sound stubbed */
export function loadLogic() {
  const html = fs.readFileSync(GAME_HTML, 'utf8');
  const start = html.indexOf('const SPR=');
  const end = html.indexOf('/* ===== framebuffer');
  if (start < 0 || end < start) throw new Error(`game logic markers not found in ${GAME_HTML}`);
  const ctx = { sfx() {}, console };
  vm.createContext(ctx);
  vm.runInContext(html.slice(start, end) + '\n;this.api={tick,isBoss,NUM_LEVELS};', ctx);
  return ctx.api;
}

export const clone = o => JSON.parse(JSON.stringify(o));

/** starts headless Chrome and returns `ev` (evaluate an expression in the page) and `close` */
export async function chrome({ init = '' } = {}) {
  const port = 9400 + Math.floor(Math.random() * 500);
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'si-chrome-'));
  const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let ws;
  for (let i = 0; i < 75 && !ws; i++) {
    try {
      const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page');
      ws = new WebSocket(page.webSocketDebuggerUrl);
    } catch { await sleep(200); }
  }
  if (!ws) throw new Error('Chrome did not start');
  await new Promise(r => (ws.onopen = r));
  let id = 0;
  const pending = {};
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pending[m.id]) { pending[m.id](m); delete pending[m.id]; } };
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pending[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async expr => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
    if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'evaluation failed');
    return r.result.result.value;
  };
  await send('Page.enable');
  if (init) await send('Page.addScriptToEvaluateOnNewDocument', { source: init });
  const open = async (url, wait = 2000) => { await send('Page.navigate', { url }); await sleep(wait); };
  // the profile is removed once Chrome has exited, as it keeps writing to it until then
  const close = async () => {
    ws.close();
    const exited = new Promise(r => proc.once('exit', r));
    proc.kill();
    await exited;
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  };
  return { ev, open, close };
}
