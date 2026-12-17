/* Injected into the game page by record.mjs. Logs the start state and the per-tick input of every
   game, so a game can be replayed exactly. "Save recording" downloads them as JSON. */
(() => {
  const real = tick, games = [];
  let cur = null;
  // the page's loop calls tick() through the global binding, so replacing it here catches every tick
  window.tick = function (g_, h, e) {
    if (!cur || cur.g !== g_) { cur = { g: g_, start: JSON.parse(JSON.stringify(g_)), inputs: [] }; games.push(cur); }
    cur.inputs.push([h, e]);
    return real(g_, h, e);
  };

  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:9;display:flex;gap:10px;align-items:center;padding:10px 14px;border-radius:12px;background:rgba(0,0,0,.75);color:#fff;font:600 14px system-ui,sans-serif';
  const info = document.createElement('span');
  const save = document.createElement('button');
  save.textContent = 'Save recording';
  save.style.cssText = 'min-height:36px;padding:0 14px;border-radius:99px;border:2px solid #fff;background:transparent;color:#fff;font:inherit;cursor:pointer';
  box.append(info, save);
  document.body.append(box);

  const secs = () => games.reduce((a, x) => a + x.inputs.length, 0) / 10;
  setInterval(() => {
    const s = secs();
    info.textContent = `\u25CF REC  ${games.length} game${games.length === 1 ? '' : 's'} \u00B7 ${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  }, 250);

  save.addEventListener('click', () => {
    const data = JSON.stringify({ games: games.map(x => ({ start: x.start, inputs: x.inputs })) });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
    a.download = `space-impact-recording-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.json`;
    a.click();
    dev.focus({ preventScroll: true });
  });
  window.__rec = games;
})();
