// node render.cjs <out folder> <w> <h> <q> <frames: a..b[:step] or comma list> [label]
// Serves the film page itself, then develops the frames one by one into numbered JPEGs. Frame = film time x 30.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [, , out, w = 1920, h = 1080, q = 1, spec = '0-0', label = ''] = process.argv, ROOT = path.join(__dirname, 'eng'), SHOP = path.join(__dirname, '../public/img');
const L = spec.split(',').flatMap(s => { const m = /^(\d+)(?:\.\.(\d+))?(?::(\d+))?$/.exec(s.trim()), a = +m[1], b = m[2] === undefined ? a : +m[2], o = []; for (let i = a; i <= b; i += +(m[3] || 1)) o.push(i); return o; });
const M = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.woff2': 'font/woff2' };
fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  if (req.method === 'POST') { const f = path.join(out, path.basename(u)), c = []; req.on('data', d => c.push(d)); req.on('end', () => { fs.writeFileSync(f + '.part', Buffer.concat(c)); fs.renameSync(f + '.part', f); res.end('ok'); }); return; }
  const f = u.startsWith('/shop/') ? path.join(SHOP, path.normalize(u.slice(5))) : path.join(ROOT, path.normalize(u)); if (!f.startsWith(ROOT) && !f.startsWith(SHOP)) { res.statusCode = 403; return res.end(); }
  fs.readFile(f, (e, d) => { if (e) { res.statusCode = 404; return res.end(); } res.setHeader('content-type', M[path.extname(f)] || 'application/octet-stream'); res.end(d); });
});
srv.listen(0, '127.0.0.1', async () => {
  const soft = process.env.SOFT ? {} : { env: { ...process.env, EGL_PLATFORM: 'surfaceless', LIBGL_ALWAYS_SOFTWARE: '1', GALLIUM_DRIVER: 'llvmpipe', LP_NUM_THREADS: process.env.LPT || '4' }, args: ['--use-gl=angle', '--use-angle=gl-egl', '--ignore-gpu-blocklist', '--disable-gpu-watchdog'] };
  const P = srv.address().port, b = await chromium.launch(soft), p = await b.newPage({ viewport: { width: 800, height: 600 } }), seen = new Set();
  p.on('console', m => { if (['error', 'warning'].includes(m.type()) || process.env.LOG) { const s = m.text().slice(0, 1400); if (!seen.has(s) && seen.size < 14) { seen.add(s); console.log('[page]', s); } } }); p.on('pageerror', e => console.log('[page error]', (e.stack || e.message).slice(0, 700)));
  await p.goto(`http://127.0.0.1:${P}/film.html?w=${w}&h=${h}&q=${q}${process.env.XQ || ''}`); await p.waitForFunction(() => window.film && (film.ok || film.err), null, { timeout: 20000 }); const er = await p.evaluate(() => film.err); if (er) { console.log('fonts', er); process.exit(1); }
  const t0 = Date.now(); let n = 0;
  for (const f of L) {
    const name = String(f).padStart(5, '0') + '.jpg'; if (process.env.SKIP && fs.existsSync(path.join(out, name))) continue; const a = Date.now();
    try { await p.evaluate(([f, u, s]) => s ? film.pre(s, f, u) : film.send(f, u), [f, `/put/${name}`, process.env.SHOT || '']); } catch (e) { console.log('frame', f, 'FAILED', e.message.slice(0, 900)); process.exitCode = 1; break; }
    n++; if (L.length <= 4 || n % 30 === 0) console.log(label, 'frame', f, ((Date.now() - a) / 1000).toFixed(2) + 's', 'avg', ((Date.now() - t0) / n / 1000).toFixed(2) + 's');
  }
  console.log(label, n, 'frames', ((Date.now() - t0) / 1000).toFixed(1) + 's'); await b.close(); srv.close();
});
