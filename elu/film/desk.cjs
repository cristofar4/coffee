// node desk.cjs [url]   films the real shop on a desktop screen, one picture per film frame, for the browser window in the last scene -> eng/img/desk/001.jpg ...
// The page animations are slowed down while it is being photographed, so they run at the right speed in the film.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), OUT = path.join(__dirname, 'eng/img/desk'), N = 130, FPS = 30;
const K = [[0, 0], [1.25, 0], [1.95, 862], [2.20, 862], [2.80, 1775], [9, 1775]], TAPS = [[92, 'Harbour kaftan'], [110, 'Mango sweatshirt']], ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;   // seconds, scroll
const at = t => { let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; const [a, p] = K[i], [b, q] = K[i + 1]; return p + (q - p) * ease(Math.min(1, Math.max(0, (t - a) / (b - a)))); };
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] }), p = await b.newPage({ viewport: { width: 1440, height: 810 } });
  await p.goto(process.argv[2] || 'http://localhost:5210/', { waitUntil: 'networkidle' }); for (const [, y] of K) { await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(450); } await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(900);
  const c = await p.context().newCDPSession(p); await c.send('Animation.enable'); await c.send('Animation.setPlaybackRate', { playbackRate: .09 });
  const t0 = Date.now(); for (let i = 0; i < N; i++) { await p.evaluate(y => new Promise(r => { scrollTo({ top: y, behavior: 'instant' }); requestAnimationFrame(() => requestAnimationFrame(r)); }), at(i / FPS)); const q = TAPS.find(q => q[0] === i); if (q) await p.evaluate(n => { const e = [...document.querySelectorAll('#fitting button')].find(b => (b.getAttribute('aria-label') || b.textContent).includes(n)); e ? e.click() : console.log('no card', n); }, q[1]); await p.screenshot({ path: path.join(OUT, String(i + 1).padStart(3, '0') + '.jpg'), type: 'jpeg', quality: 86 }); } console.log(N, 'pictures', ((Date.now() - t0) / 1000).toFixed(1) + 's'); await b.close();
})();
