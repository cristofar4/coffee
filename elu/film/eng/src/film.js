// The cut. Each shot owns a stretch of the film; frame(n) finds the shot and develops one frame.
import { FPS, canvas, develop, W, H, free } from './core.js';
import { loadFonts } from './type.js';
import { CUT, END } from './cut.js';
const made = {}; let current = null;
const open = async n => {
  if (!made[n]) { const [, a, b] = CUT.find(s => s[0] === n), m = await import(`./shots/${n}.js`); made[n] = await m.default(a, b); Object.assign(made[n], { a, b }); }
  if (current && current !== n) { const old = made[current]; if (old) { free(old.scene); old.over && free(old.over); old.done?.(); } delete made[current]; }
  current = n; return made[n];
};
window.film = {
  FPS, END, W, H,
  async frame(f, q = .98, type = 'image/jpeg') { const t = f / FPS + 1e-6, s = CUT.find(s => t >= s[1] && t < s[2]) || CUT[CUT.length - 1]; await develop(await open(s[0]), f); return new Promise(r => canvas.toBlob(r, type, q)); },
  /** a few frames of a scene from before it starts or after it ends, for pictures inside other pictures */
  async pre(name, f, url, q = .94) { const s = await open(name), a = s.a, b = s.b; s.a = -99; s.b = 999; await develop(s, f); s.a = a; s.b = b; const k = await new Promise(r => canvas.toBlob(r, 'image/jpeg', q)), r = await fetch(url, { method: 'POST', body: k }); if (!r.ok) throw new Error('send ' + r.status); return k.size; },
  async send(f, url, q) { const b = await this.frame(f, q); const r = await fetch(url, { method: 'POST', body: b }); if (!r.ok) throw new Error('send ' + r.status); return b.size; },
};
loadFonts().then(() => { window.film.ok = true; }).catch(e => { window.film.err = String(e); });
