// Shops in the built site with a real browser: npm run build && npm run e2e
// Needs Playwright with Chromium (npm i -D playwright, or a global install).
// Every story gets its own browser context, and four of them run at the same time.
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { extname, join, normalize } from 'node:path'

const { chromium } = createRequire(import.meta.url)('playwright')
const DIST = join(import.meta.dirname, '../../dist'); if (!existsSync(join(DIST, 'index.html'))) { console.error('Run npm run build first.'); process.exit(1) }

/* ---------- a plain file server, one folder deep, to prove the site works anywhere ---------- */
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' }
const server = createServer((q, r) => {
  const path = decodeURIComponent(new URL(q.url, 'http://x').pathname); const f = join(DIST, normalize(path.replace(/^\/some\/folder\//, '/')).replace(/\/$/, '/index.html'))
  if (!path.startsWith('/some/folder/') || !f.startsWith(DIST) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404).end(); return }
  r.writeHead(200, { 'content-type': TYPE[extname(f)] ?? 'application/octet-stream' }); createReadStream(f).pipe(r)
})
await new Promise((ok) => server.listen(0, '127.0.0.1', ok)); const SITE = `http://127.0.0.1:${server.address().port}/some/folder/`

/* ---------- small helpers ---------- */
class Wrong extends Error {}
const same = (got, want, what) => { if (JSON.stringify(got) !== JSON.stringify(want)) throw new Wrong(`${what}: expected ${JSON.stringify(want)}, got ${JSON.stringify(got)}`) }
const ok = (v, what) => { if (!v) throw new Wrong(what) }
const until = async (f, what, ms = 6000) => { const end = Date.now() + ms; let last; for (;;) { last = await f().catch((e) => e.message); if (last === true) return; if (Date.now() > end) throw new Wrong(`${what} (last seen: ${JSON.stringify(last)})`); await new Promise((r) => setTimeout(r, 60)) } }
const has = (loc, text, what = '') => until(async () => { const t = (await loc.innerText({ timeout: 900 })).replace(/\s+/g, ' '); return t.includes(text) || t }, `${what || loc} should say “${text}”`)
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const DESK = { width: 1440, height: 900 }; const PHONE = { width: 390, height: 844 }
async function visit(hash = '', { size = DESK, still = false, night = false, locked = false } = {}) {
  const phone = size.width < 800
  const c = await browser.newContext({ viewport: size, isMobile: phone, hasTouch: phone, reducedMotion: still ? 'reduce' : 'no-preference', colorScheme: night ? 'dark' : 'light' }); const p = await c.newPage(); p.setDefaultTimeout(8000); p.trouble = []
  if (locked) await p.addInitScript(() => { for (const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, { get() { throw new DOMException('Access is denied', 'SecurityError') } }) })
  p.on('pageerror', (e) => p.trouble.push(`error: ${e.message}`)); p.on('console', (m) => { if (m.type() === 'error') p.trouble.push(`console: ${m.text().slice(0, 200)}`) })
  p.on('response', (r) => { if (r.status() >= 400) p.trouble.push(`${r.status()} ${r.url()}`) }); p.on('request', (r) => { if (!r.url().startsWith(SITE) && !/^(data|blob):/.test(r.url())) p.trouble.push(`asked another site for ${r.url()}`) })
  await p.goto(SITE + hash); await p.waitForFunction(() => document.fonts.status === 'loaded'); return p
}
const to = (p, sel) => p.evaluate(async (s) => { for (let i = 0; i < 3; i++) { document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }); await new Promise((r) => setTimeout(r, 160)) } }, sel)
const bag = (p) => p.locator('.nav [data-bag]'); const count = (p, n) => until(async () => { const l = await bag(p).getAttribute('aria-label'); return l === `Bag, ${n} ${n === 1 ? 'piece' : 'pieces'}` || l }, `the bag should count ${n}`)
const dialog = (p) => p.getByRole('dialog', { name: /carrying|empty/ })

/* ---------- the stories ---------- */
const stories = {
  'order from a card, check out, and follow the parcel home': async () => {
    const p = await visit('#new'); await to(p, '.rail [data-piece="ink-dress"]'); const card = p.locator('.rail [data-piece="ink-dress"]')
    await card.getByRole('button', { name: 'Order Ink-dot dress' }).click(); await card.getByRole('group', { name: 'Size for Ink-dot dress' }).getByRole('button', { name: 'M', exact: true }).click()
    await has(card, 'In your bag'); await count(p, 1); await bag(p).click(); const d = dialog(p); await has(d, 'You are carrying 1'); await has(d, 'Add ₦94,000 more and delivery is free')
    await d.getByRole('button', { name: 'One more' }).click(); await d.getByRole('button', { name: 'One more' }).click(); await has(d, 'You are carrying 3'); await has(d, 'Delivery is free on this order'); await has(d, '₦168,000')
    await until(async () => (await d.locator('.stack__layer').count()) === 3, 'the hand should hold three folded layers')
    await d.getByRole('button', { name: 'One less' }).click(); await has(d, 'You are carrying 2'); await d.getByRole('button', { name: /Check out/ }).click()
    await has(p.locator('h1'), 'Where is it going?'); same(await p.title(), 'Check out | Èlú', 'the tab')
    await p.getByRole('button', { name: /Place order/ }).click(); same(await p.locator('[aria-invalid="true"]').count(), 3, 'empty boxes that were pointed out'); same(await p.evaluate(() => document.activeElement.name), 'name', 'the box the cursor jumps to')
    await p.getByRole('radio', { name: /Lagos Island, Lekki and Ajah/ }).click(); await has(p.locator('.co__bill'), 'Total ₦114,500')
    await p.getByLabel('Name').fill('Ada Obi'); await p.getByLabel('Phone').fill('12345'); await p.getByLabel('Address and landmark').fill('14 Admiralty Way, by the blue gate'); await p.getByRole('button', { name: /Place order/ }).click()
    same(await p.locator('[aria-invalid="true"]').count(), 1, 'only the phone number is wrong now'); await p.getByLabel('Phone').fill('+234 803 123 4567'); await p.getByRole('radio', { name: /Bank transfer/ }).click(); await p.reload(); same(await p.getByLabel('Address and landmark').inputValue(), '14 Admiralty Way, by the blue gate', 'the address after a reload'); same(await p.getByRole('radio', { name: /Bank transfer/ }).isChecked(), true, 'the way to pay after a reload'); await p.getByRole('button', { name: /Place order/ }).click()
    await has(p.locator('h1'), 'It is on the table'); await has(p.locator('.or'), '₦114,500'); await has(p.locator('.or'), '08031234567'); await has(p.locator('.or'), '14 Admiralty Way'); await count(p, 0)
    const age = (ms) => p.evaluate((m) => { const k = 'elu:shop:1'; const s = JSON.parse(localStorage.getItem(k)); s.order.placedAt = Date.now() - m; localStorage.setItem(k, JSON.stringify(s)) }, ms)
    await age(15000); await p.reload(); await has(p.locator('h1'), 'Cutting now'); await age(600000); await p.reload(); await has(p.locator('h1'), 'It is yours now'); same(await p.getByRole('progressbar', { name: 'Order progress' }).getAttribute('aria-valuetext'), 'Delivered', 'progress'); return p
  },
  'on a phone: try outfits on in the fitting room and order the one you like': async () => {
    const p = await visit('#fitting', { size: PHONE }); await to(p, '.fit__stage'); const cv = p.locator('.fit canvas'); await until(async () => cv.evaluate((c) => c.width > 300), 'the mirror should be ready')
    const look = () => cv.evaluate((c) => { const s = document.createElement('canvas'); s.width = 24; s.height = 36; const x = s.getContext('2d'); x.drawImage(c, 0, 0, 24, 36); return [...x.getImageData(0, 0, 24, 36).data] })
    await to(p, '.fit__wheel'); await until(async () => (await look()).some((v) => v > 60), 'somebody should be standing in the mirror'); const before = await look()
    await p.getByRole('button', { name: 'Wear the Grand agbada' }).tap(); await has(p.locator('.fit__name'), 'Grand agbada'); await has(p.locator('.fit__name'), '₦185,000'); await until(async () => { const now = await look(); return now.reduce((s, v, i) => s + Math.abs(v - before[i]), 0) / now.length > 4 }, 'the person should be wearing something else')
    await until(async () => (await p.locator('.fit__stage').getAttribute('data-busy')) === 'false', 'the change should finish'); await p.getByRole('button', { name: 'Casual' }).tap(); await until(async () => /Flare jean|Wide trouser|Big stone tee/.test(await p.locator('.fit__name').innerText()), 'the casual rail should open')
    const name = (await p.locator('.fit__name b').innerText()).trim(); const well = p.locator('.fit__well'); await well.getByRole('button', { name: `Order ${name}` }).tap(); await well.getByRole('group').getByRole('button', { name: 'L', exact: true }).tap(); await count(p, 1); await bag(p).tap(); await has(dialog(p), name); await has(dialog(p), 'Size L')
    await p.keyboard.press('Escape'); await until(async () => !(await dialog(p).isVisible()), 'Escape should close the bag'); return p
  },
  'dye and print two hoodies': async () => {
    const p = await visit('#make'); await to(p, '.bod'); const m = p.locator('#make')
    await m.getByRole('radio', { name: 'Camwood' }).click(); await m.getByRole('tab', { name: 'Write your own' }).click(); await m.locator('textarea, input[type=text], .pan--words input').first().fill('Small chops'); await m.getByRole('radio', { name: 'XL', exact: true }).click()
    await until(async () => (await m.getByRole('img', { name: /wearing your hoodie/ }).getAttribute('aria-label')).includes('Small chops'), 'the words should be on the chest')
    await p.reload(); await to(p, '.bod'); await until(async () => (await m.getByRole('img', { name: /wearing your hoodie/ }).getAttribute('aria-label')).includes('Small chops'), 'the words should survive a reload'); same(await m.getByRole('radio', { name: 'Camwood' }).isChecked(), true, 'so should the dye');
    await m.getByRole('button', { name: /Order mine/ }).click(); await count(p, 1); await m.locator('textarea, input[type=text], .pan--words input').first().fill('Big man'); await until(async () => (await m.getByRole('button', { name: /Order mine/ }).count()) === 1, 'the button should be ready again'); await m.getByRole('button', { name: /Order mine/ }).click(); await count(p, 2)
    await bag(p).click(); const d = dialog(p); await has(d, 'Size XL, camwood dye, “Small chops”'); await has(d, 'Size XL, camwood dye, “Big man”'); await has(d, '₦76,000'); same(await d.locator('.bag__lines > li').count(), 2, 'two different hoodies, two lines'); return p
  },
  'search in your own words, filter, look closer, and come back to the same place': async () => {
    const p = await visit('#find'); await to(p, '.find__bar'); const box = p.getByRole('searchbox', { name: 'Search the clothes' }); await box.fill('something blue'); await has(p.locator('.find__foot'), 'pieces for something blue'); const n = parseInt(await p.locator('.find__foot p').innerText())
    await until(async () => (await p.locator('.orb[data-on="true"]').count()) >= 3, 'photos should line up'); await box.press('Enter'); await has(p.locator('#sh-n'), `${n} pieces`); await has(p.locator('.sh__grid header'), '“something blue”')
    await p.getByLabel('Type').selectOption('kaftans'); const shown = async () => parseInt(await p.locator('#sh-n').innerText()); await until(async () => { const k = await shown(); return (k > 0 && k < n) || k }, `kaftans should narrow ${n} down`); const k = await shown(); await p.getByLabel('Sort by').selectOption('high')
    await until(async () => { const v = (await p.locator('.sh__cards .pc__price').allInnerTexts()).map((x) => +x.replace(/\D/g, '')); return v.every((x, i) => !i || x <= v[i - 1]) || v }, 'highest price first')
    await p.evaluate(() => addEventListener('click', () => { window.pressedAt = scrollY }, true)); const href = await p.locator('.sh__cards .pc__photo').last().getAttribute('href'); await p.locator('.sh__cards .pc__photo').last().click()
    await p.waitForFunction((h) => location.hash === h, href); await p.locator('.pp h1').waitFor(); same(await p.evaluate(() => scrollY), 0, 'a piece opens at its top'); await p.goBack(); await has(p.locator('#sh-n'), `${k} pieces`); const y = await p.evaluate(() => window.pressedAt); ok(y > 300, 'the test should have scrolled'); await until(async () => { const now = await p.evaluate(() => scrollY); return Math.abs(now - y) < 4 || now }, `back at ${y}`)
    await p.getByRole('button', { name: 'Clear all' }).click(); await has(p.locator('#sh-n'), '34 pieces'); await p.getByRole('searchbox', { name: 'Looking for' }).fill('a spaceship'); await has(p.locator('.sh__none'), 'Nothing fits all of that'); await p.getByRole('button', { name: 'a wedding' }).click(); await until(async () => (await p.locator('.sh__cards .pc').count()) > 0, 'a suggestion should find something')
    await p.getByRole('button', { name: /Advanced/ }).click(); await p.getByRole('radio', { name: 'Heavy' }).click(); await p.getByRole('button', { name: /Remove Heavy cloth/ }).click(); return p
  },
  'the tape finds your size': async () => {
    const p = await visit('#wear-sky'); await p.locator('.tape').waitFor(); const r = p.getByRole('slider', { name: /chest/ }); await r.focus(); for (let i = 0; i < 9; i++) await p.keyboard.press('ArrowRight'); await has(p.locator('.tape'), 'is a L'); await has(p.locator('.pp__buy'), 'Order size L')
    await p.getByRole('radio', { name: 'XXL', exact: true }).click(); await has(p.locator('.pp__buy'), 'Order size XXL'); await p.getByRole('button', { name: /Order size XXL/ }).click(); await count(p, 1); await has(p.locator('.pp__buy'), 'Check out')
    const win = await p.locator('.tape__win').boundingBox(); await p.mouse.move(win.x + win.width * 0.6, win.y + win.height / 2); await p.mouse.down(); await p.mouse.move(win.x + win.width * 0.6 + 400, win.y + win.height / 2, { steps: 12 }); await p.mouse.up(); await until(async () => !(await p.locator('.pp__buy').innerText()).includes('XXL'), 'pulling the tape should change the size'); return p
  },
  'leave a comment, find it again, take it away': async () => {
    const p = await visit('#talk', { size: PHONE }); await to(p, '.prof'); await has(p.locator('#talk'), 'These comments are samples'); await p.getByRole('button', { name: 'Add yours' }).tap(); const f = p.locator('.prof__back'); await until(async () => (await f.getAttribute('inert')) === null, 'the panel should turn over')
    await f.getByRole('button', { name: /Post comment/ }).tap(); await has(f, 'Add a name'); await f.getByLabel('Name').fill('Bisi'); await f.getByLabel('What you wore').selectOption('agbada'); await f.getByLabel('What happened').fill('<b>My father</b> asked for one.'); await f.getByRole('button', { name: /Post comment/ }).tap()
    await has(p.locator('.pop'), '<b>My father</b> asked for one.'); await has(p.locator('.prof__front'), 'Bisi'); await until(async () => p.locator('.prof__front li').evaluateAll((l) => l.length === 7 && l.every((x) => getComputedStyle(x).opacity === '1')), 'all seven names should be visible')
    await p.reload(); await to(p, '.prof'); await has(p.locator('.prof__front'), 'Bisi'); await p.locator('.prof__front').getByRole('button', { name: /Bisi/ }).tap(); await p.getByRole('button', { name: 'Remove my comment' }).tap(); await until(async () => !(await p.locator('.prof__front').innerText()).includes('Bisi'), 'it should be gone'); return p
  },
  'sun and moon: press, drag, arrow keys, and it remembers': async () => {
    const p = await visit(); const t = p.locator('.hero').getByRole('switch', { name: 'Night dye' }); const at = () => p.evaluate(() => +getComputedStyle(document.documentElement).getPropertyValue('--t')); same(await at(), 0, 'day to begin with'); await t.click(); await until(async () => (await at()) === 1, 'night after a press'); same(await t.getAttribute('aria-checked'), 'true', 'the switch')
    await p.reload(); same(await at(), 1, 'still night after a reload'); const b = await t.boundingBox(); await p.mouse.move(b.x + b.width * 0.25, b.y + b.height / 2); await p.mouse.down(); await p.mouse.move(b.x + b.width * 0.45, b.y + b.height / 2, { steps: 6 }); const mid = await at(); ok(mid > 0.05 && mid < 0.95, `half way is dusk, got ${mid}`); await p.mouse.move(b.x + b.width * 0.95, b.y + b.height / 2, { steps: 6 }); await p.mouse.up(); await until(async () => (await at()) === 0, 'day after a drag')
    await t.focus(); await p.keyboard.press('ArrowLeft'); await until(async () => (await at()) === 1, 'left arrow is night'); await p.keyboard.press('Space'); await until(async () => (await at()) === 0, 'space flips it'); return p
  },
  'the price list turns into bars, and the sums are right': async () => {
    const p = await visit('#hands'); await to(p, '.led'); const led = p.locator('.led'); await has(led, '₦54,000'); await led.getByRole('button', { name: 'Show as bars' }).click(); await has(led, 'What one wear costs'); await until(async () => led.locator('.led__cap').evaluateAll((c) => c.length === 5 && c.every((x) => getComputedStyle(x).visibility === 'visible' && +getComputedStyle(x).opacity > 0.98)), 'five bars with a number on each')
    const caps = async () => (await led.locator('.led__cap').allInnerTexts()).map((x) => +x.replace(/\D/g, '')); same((await caps()).slice(0, 4), [54000, 58000, 42000, 46000].map((x) => Math.round(x / 208)), 'two days a week for two years'); for (let i = 0; i < 3; i++) await led.getByRole('button', { name: 'Wear it more' }).click(); same((await caps()).slice(0, 4), [54000, 58000, 42000, 46000].map((x) => Math.round(x / 520)), 'five days a week')
    const h = await led.locator('.led__i').evaluateAll((l) => l.slice(0, 4).map((x) => x.getBoundingClientRect().height)); ok(h[1] >= h[0] && h[0] >= h[3] && h[3] >= h[2], `taller means dearer, got ${h.map(Math.round)}`); await led.getByRole('button', { name: 'Show as a list' }).click(); await has(led, '₦42,000'); return p
  },
  'buy something without touching the mouse': async () => {
    const p = await visit('#shop-knits'); await p.locator('.sh__cards .pc').first().waitFor(); await p.locator('.sh__cards .pc__photo').first().focus(); await p.keyboard.press('Tab'); const arrow = await p.evaluate(() => document.activeElement.getAttribute('aria-label')); ok(/^Order /.test(arrow), `Tab should reach the order arrow, got ${arrow}`)
    await p.keyboard.press('Enter'); await until(async () => (await p.evaluate(() => document.activeElement.textContent)) === 'S', 'the first size should be ready'); await p.keyboard.press('Enter'); await count(p, 1); await bag(p).focus(); await p.keyboard.press('Enter'); await dialog(p).waitFor(); for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); ok(await p.evaluate(() => document.activeElement === document.body || !!document.activeElement.closest('dialog')), 'focus must stay inside the open bag') }
    await dialog(p).getByRole('button', { name: /Check out/ }).focus(); await p.keyboard.press('Enter'); await p.getByLabel('Name').focus(); await p.keyboard.type('Tunde'); await p.keyboard.press('Tab'); await p.keyboard.type('08031234567'); await p.keyboard.press('Tab'); await p.keyboard.type('3 Broad Street, beside the bank'); await p.getByRole('button', { name: /Place order/ }).focus(); await p.keyboard.press('Enter'); await has(p.locator('h1'), 'It is on the table'); return p
  },
  'a browser that keeps nothing: everything still works until the tab closes': async () => {
    const p = await visit('#wear-sky', { locked: true }); await p.locator('.pp__buy .btn').first().click(); await count(p, 1); await p.locator('.nav').getByRole('switch', { name: 'Night dye' }).click(); await until(async () => p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--t').trim() === '1'), 'night')
    await bag(p).click(); await dialog(p).getByRole('button', { name: /Check out/ }).click(); await p.getByLabel('Name').fill('Ada Obi'); await p.getByLabel('Phone').fill('0803 123 4567'); await p.getByLabel('Address and landmark').fill('14 Admiralty Way, by the blue gate'); await p.getByRole('button', { name: /Place order/ }).click(); await has(p.locator('h1'), 'It is on the table'); return p
  },
  'the menu and the footer go where they say': async () => {
    const p = await visit('', { size: PHONE, night: true }); await p.locator('.hero').getByRole('button', { name: 'Menu' }).tap(); const m = p.getByRole('dialog', { name: 'Menu' }); await m.getByRole('link', { name: /Shop/ }).tap(); await has(p.locator('.sh h1'), 'We make the best clothes'); await p.locator('.nav').getByRole('button', { name: 'Menu' }).tap(); await m.getByRole('link', { name: /Make yours/ }).tap()
    await until(async () => p.evaluate(() => { const r = document.getElementById('make')?.getBoundingClientRect(); return !!r && Math.abs(r.top - 76) < 90 }), 'the hoodie maker should slide into view', 9000); await p.locator('footer').getByRole('link', { name: 'Denim' }).tap(); await has(p.locator('#sh-n'), 'pieces'); same(await p.getByLabel('Type').inputValue(), 'denim', 'the denim link'); return p
  },
}

/* ---------- every page on every screen ---------- */
const PAGES = ['', '#shop', '#wear-agbada', '#checkout', '#order', '#checkout-full', '#order-full']
const seed = (p, kind) => p.evaluate((k) => { const line = { key: 'x|M|', id: 'cable-knit', size: 'M', qty: 2 }; const o = { id: 'ELU-1234', placedAt: Date.now(), lines: [line], zone: 'nigeria', name: 'Oluwaseun Adebayo-Williams', phone: '08031234567', address: '221 Herbert Macaulay Way, opposite the big yellow church, Yaba', pay: 'transfer', goods: 88000, delivery: 5500, total: 93500 }; localStorage.setItem('elu:shop:1', JSON.stringify({ lines: k === 'checkout' ? [line] : [], order: k === 'order' ? o : null })) }, kind)
const audit = (w, h, night) => async () => {
  const p = await visit('', { size: { width: w, height: h }, still: true, night }); const wrong = []
  for (const page of PAGES) {
    const [hash, full] = page.split('-full'); await seed(p, full === undefined ? '' : hash.slice(1)); await p.goto(SITE + hash); await p.reload(); await p.waitForTimeout(250)
    wrong.push(...(await p.evaluate(async ([name, W]) => {
      const out = []; const say = (x) => out.push(`${name || '#home'} at ${W}: ${x}`); const nap = (ms) => new Promise((r) => setTimeout(r, ms))
      for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.9) { scrollTo(0, y); await nap(35) } await nap(250)
      if (innerWidth !== W || document.documentElement.scrollWidth > W) say(`the page is ${Math.max(innerWidth, document.documentElement.scrollWidth)}px wide`)
      if (document.querySelectorAll('h1').length !== 1) say(`${document.querySelectorAll('h1').length} main headings`)
      const shown = (e) => { for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05 || x.inert || x.getAttribute?.('aria-hidden') === 'true') return false } const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
      for (const i of document.images) { if (i.complete ? !i.naturalWidth && i.loading !== 'lazy' : i.loading !== 'lazy') say(`picture missing ${i.getAttribute('src')}`); if (!i.hasAttribute('alt')) say(`picture without alt ${i.getAttribute('src')}`) }
      const small = new Set(); const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (walk.nextNode()) { const t = walk.currentNode; if (!t.data.trim() || !t.parentElement || t.parentElement.closest('svg, script, style')) continue; if (shown(t.parentElement) && parseFloat(getComputedStyle(t.parentElement).fontSize) < 12.95) small.add(`${t.data.trim().slice(0, 24)} (${getComputedStyle(t.parentElement).fontSize})`) } if (small.size) say(`text under 13px: ${[...small].slice(0, 5).join(', ')}`)
      for (const e of document.querySelectorAll('a[href], button, input, select, textarea')) {
        if (!shown(e)) continue; const label = (e.getAttribute('aria-label') || (e.getAttribute('aria-labelledby') && document.getElementById(e.getAttribute('aria-labelledby'))?.textContent) || e.closest('label')?.textContent || (e.id && document.querySelector(`label[for="${e.id}"]`)?.textContent) || e.textContent || '').trim(); if (!label) say(`no name on <${e.tagName.toLowerCase()} class="${e.className}">`)
        const r = (e.closest('label') ?? e).getBoundingClientRect(); const inline = e.tagName === 'A' && e.closest('p'); if (!inline && (r.height < 43.5 || r.width < 43.5) && !(e.type === 'range')) say(`small target ${Math.round(r.width)}×${Math.round(r.height)}: ${label.slice(0, 30)} .${String(e.className).slice(0, 30)}`)
      }
      const ids = [...document.querySelectorAll('[id]')].map((e) => e.id); const twice = ids.filter((x, i) => ids.indexOf(x) !== i); if (twice.length) say(`the same id twice: ${twice}`)
      return [...new Set(out)]
    }, [page, w])))
  }
  // the same thing on every page is one thing to fix
  const seen = new Set(); for (let i = 0; i < wrong.length; i++) { const k = wrong[i].replace(/^.*?: /, ''); if (seen.has(k)) wrong.splice(i--, 1); else seen.add(k) }
  if (wrong.length) throw new Wrong(wrong.join('\n      ')); return p
}
for (const [w, h, n] of [[320, 640, false], [360, 740, true], [390, 844, false], [700, 900, false], [820, 1180, true], [844, 390, false], [1024, 768, false], [1440, 900, true], [1920, 1080, false]]) stories[`every page at ${w}×${h}, ${n ? 'night' : 'day'}, without motion`] = audit(w, h, n)

/* ---------- run ---------- */
const only = process.argv[2]; const list = Object.entries(stories).filter(([n]) => !only || n.includes(only)); const t0 = Date.now(); let bad = 0
await Promise.all(Array.from({ length: 4 }, async () => {
  while (list.length) {
    const [name, run] = list.shift(); const t = Date.now(); let p
    try { p = await run(); if (p.trouble.length) throw new Wrong([...new Set(p.trouble)].join('\n      ')); console.log(`  ok    ${name} (${((Date.now() - t) / 1000).toFixed(1)}s)`) } catch (e) { bad++; console.log(`  WRONG ${name}\n      ${e instanceof Wrong ? e.message : e.stack?.replace(/\x1b\[\d+m/g, '').split('\n').slice(0, 12).join('\n      ')}`) }
    await p?.context().close().catch(() => undefined)
  }
}))
await browser.close(); server.close(); console.log(`${bad ? `${bad} went wrong` : 'All good'} in ${((Date.now() - t0) / 1000).toFixed(0)}s`); process.exit(bad ? 1 : 0)
