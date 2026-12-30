/**
 * Walks through every way of ordering in a real browser, on a desktop and on a phone.
 *
 *   npm run build && npm run e2e      everything, against the production build
 *   npm run e2e -- table              only the checks with "table" in the name
 *   BASE=http://… npm run e2e         against a server that is already running
 *
 * Needs Playwright: `npm i -D playwright && npx playwright install chromium`, or a global install.
 */
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const { chromium } = createRequire(import.meta.url)('playwright')
const only = process.argv.slice(2).filter((a) => !a.startsWith('--')).join(' ').toLowerCase()
const KEY = 'bloop:v1'
const SCREENS = {
  desktop: { viewport: { width: 1440, height: 900 } },
  phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  small: { viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true },
}
/** A Wednesday, mid-morning, unless a check says otherwise. */
const MORNING = '2027-03-10T10:05:00'
const line = (id, size, qty = 1) => ({ id, ...(size ? { size } : {}), qty, key: `${id}|${size ?? ''}||` })
const ADA = { name: 'Ada', phone: '0803 123 4567', address: '4 Bode Thomas Street' }

const checks = []
const check = (name, opts, run) => { for (const screen of opts.on ?? ['desktop', 'phone']) checks.push({ name, screen, run, ...opts }) }

// ------------------------------------------------------------------ the checks
check('delivery, from the menu to the front door', { hash: 'menu' }, async ({ page, saved, phone }) => {
  await page.getByRole('region', { name: 'What are you having?' }).getByRole('button', { name: 'Add Caramel Crumble to your cup' }).click()
  await page.getByRole('button', { name: 'One more Caramel Crumble' }).click({ timeout: 8000 })
  await page.waitForFunction((k) => JSON.parse(localStorage[k] ?? '{}').lines?.[0]?.qty === 2, KEY)
  await page.getByRole('button', { name: /Open your cup, 2 inside, ₦13,600/ }).click()
  const cup = page.getByRole('dialog', { name: 'Your cup' })
  await cup.getByText('₦1,400 more and delivery is free').waitFor()
  await cup.getByRole('button', { name: /Add a butter croissant/ }).click()
  await cup.getByText('The cup is full, so delivery is on us.').waitFor()
  await cup.getByRole('button', { name: /Check out ₦16,100/ }).click()

  await page.getByRole('heading', { name: 'Nearly yours.' }).waitFor()
  await page.getByLabel('Area').selectOption({ label: 'Surulere' })
  await page.getByText(/Coming from our Yaba shop on Herbert Macaulay Way/).waitFor()
  await page.getByLabel('House, street, landmark').fill('4 Bode Thomas Street')
  await page.getByLabel('Name on the cup').fill('Ada')
  await page.getByLabel('Phone').fill('0803 123 4567')
  await page.getByRole('radio', { name: /^Cash/ }).check()
  await page.getByRole('button', { name: /Place order ₦16,100/ }).click()

  await page.waitForFunction(() => location.hash.startsWith('#order-b'))
  await page.getByRole('heading', { name: 'The bar has your order.' }).waitFor()
  const s = await saved()
  assert.equal(s.lines.length, 0, 'the cup is empty once the order is in')
  assert.equal(s.orders[0].total, 16100)
  assert.equal(s.orders[0].delivery, 0)
  assert.equal(s.orders[0].pay, 'cash')
  assert.equal(await page.locator('.track-live, .bar-live').first().innerText(), phone ? 'Track' : 'Track my order')
  for (const say of ['Beans are going through the grinder.', 'Milk is meeting coffee.', 'Your rider has left the shop.', 'Go and open the door.']) {
    await page.getByRole('button', { name: 'Skip ahead' }).click()
    await page.getByRole('heading', { name: say }).waitFor()
  }
  await page.getByRole('button', { name: 'Same again' }).click()
  await page.getByRole('dialog', { name: 'Your cup' }).getByText('Caramel Crumble').waitFor()
  assert.equal((await saved()).lines.length, 2, 'same again puts the same things back')
})

check('checkout says what is missing and goes to it', { hash: 'checkout', seed: { lines: [line('flat', 'm')] } }, async ({ page, saved }) => {
  const place = page.getByRole('button', { name: /Place order/ })
  await place.click()
  await page.getByText('Which part of Lagos are you in?').waitFor()
  for (const t of ['The rider needs a house number and a street.', 'What should we write on the cup?', 'That doesn’t look like a Nigerian number. Try 0803 123 4567.']) assert.ok(await page.getByText(t).isVisible(), t)
  assert.equal(await page.evaluate(() => document.activeElement.dataset.f), 'area', 'the first gap has the focus')
  await page.getByLabel('Area').selectOption({ label: 'Yaba' })
  await page.getByLabel('House, street, landmark').fill('1 Test Close')
  await page.getByLabel('Name on the cup').fill('Bisi')
  await page.getByLabel('Phone').fill('12345')
  await place.click()
  assert.equal(await page.evaluate(() => document.activeElement.dataset.f), 'phone')
  assert.equal(await page.getByRole('alert').count(), 1, 'answered questions stop complaining')
  assert.equal((await saved()).orders.length, 0)
  await page.getByLabel('Phone').fill('+234 803 123 4567')
  await place.click()
  await page.waitForFunction(() => location.hash.startsWith('#order-b'))
})

check('too far for a rider becomes a pickup', { hash: 'checkout', seed: { lines: [line('latte', 'l')], contact: ADA } }, async ({ page, saved }) => {
  await page.getByLabel('Area').selectOption({ label: 'Ikorodu' })
  await page.getByText(/Ikorodu is [\d.]+ km from our Ikeja GRA shop/).waitFor()
  await page.getByRole('button', { name: /Place order/ }).click()
  await page.getByText('That’s too far for hot coffee. Pick it up instead?').waitFor()
  await page.getByRole('button', { name: 'Pick it up in Ikeja GRA' }).click()
  await page.getByText('Isaac John Street. Go straight to the counter, no queue.').waitFor()
  await page.getByRole('button', { name: /Place order ₦5,300/ }).click()
  await page.waitForFunction(() => location.hash.startsWith('#order-b'))
  const o = (await saved()).orders[0]
  assert.deepEqual([o.way, o.shop, o.delivery], ['pickup', 'ikeja', 0])
})

check('pickup at a chosen time, every week, until told to stop', { hash: 'checkout', seed: { lines: [line('cortado', 's', 2)], contact: ADA } }, async ({ page, saved }) => {
  await page.getByRole('radio', { name: /^Pick up/ }).check()
  await page.getByRole('radio', { name: 'Lekki Phase 1' }).check()
  await page.getByRole('radio', { name: /^11:30am/ }).check()
  await page.getByRole('switch', { name: 'Send the same again every Wednesday' }).check()
  await page.getByRole('button', { name: /Place order ₦6,400/ }).click()
  await page.getByRole('heading', { name: /^We start at 11:2\dam\.$/ }).waitFor()
  await page.getByText('So it’s fresh at 11:30am.').waitFor()
  let o = (await saved()).orders[0]
  assert.deepEqual([o.shop, o.when, o.weekly], ['lekki', '11:30am', true])
  await page.getByRole('button', { name: 'Stop repeating' }).click()
  await page.getByText('and every Wednesday').waitFor({ state: 'detached' })
  o = (await saved()).orders[0]
  assert.equal(o.weekly, false)
})

check('table: book one, order to it, save it, cancel it', { hash: 'checkout', seed: { lines: [line('flat', 'm')] } }, async ({ page, saved }) => {
  await page.getByRole('radio', { name: /^At my table/ }).check()
  await page.getByLabel('Name on the cup').fill('Tobi')
  await page.getByLabel('Phone').fill('0703 123 4567')
  await page.getByRole('button', { name: /Place order/ }).click()
  await page.getByText('Book a table first, or choose another way.').waitFor()
  await page.getByRole('button', { name: 'Book a table' }).last().click()

  const form = page.getByRole('form', { name: 'Book a table' })
  await form.waitFor()
  await form.getByRole('radio', { name: 'Victoria Island' }).check()
  await form.getByRole('radio', { name: /^Friday/ }).check()
  const time = form.getByLabel('What time?')
  await time.focus()
  await time.press('Home')
  await time.press('ArrowRight')
  assert.equal(await form.locator('output').innerText(), '8:30am')
  await form.getByRole('button', { name: 'One more guest' }).click()
  await form.getByLabel('Where in the shop?').selectOption('Quiet corner')
  await form.getByRole('button', { name: 'Save my table' }).click()
  await page.getByRole('heading', { name: 'Your table is saved.' }).waitFor()
  await page.getByText('Friday 12 March, 8:30am').or(page.getByText('Friday, 12 March, 8:30am')).waitFor()
  await page.getByText('Tobi, party of 3').waitFor()
  const file = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Add to calendar' }).click()
  assert.equal((await file).suggestedFilename(), 'bloop-table.ics')

  await page.evaluate(() => { location.hash = 'checkout' })
  await page.getByText(/We’ll have it on your table in Victoria Island, Friday,? 12 March at 8:30am/).waitFor()
  await page.getByRole('button', { name: /Place order ₦4,200/ }).click()
  await page.waitForFunction(() => location.hash.startsWith('#order-b'))
  const o = (await saved()).orders[0]
  assert.deepEqual([o.way, o.shop, o.when], ['table', 'vi', '8:30am'])
  await page.evaluate(() => { location.hash = 'stay' })
  await page.getByRole('button', { name: 'Cancel it' }).click()
  await form.waitFor()
  assert.equal((await saved()).booking, null)
})

check('table: name and phone are needed', { hash: 'stay' }, async ({ page, saved }) => {
  await page.getByRole('button', { name: 'Save my table' }).click()
  await page.getByText('We need a name to put on the table.').waitFor()
  assert.equal(await page.evaluate(() => document.activeElement.autocomplete), 'name')
  assert.equal((await saved()).booking, null)
})

check('night drinks wait for ten o’clock', { hash: 'night', seed: { contact: ADA, area: 'yaba-a' } }, async ({ page, saved }) => {
  await page.getByRole('button', { name: /Order for tonight ₦7,200/ }).click()
  await page.getByRole('button', { name: /Open your cup, 1 inside/ }).click()
  await page.getByRole('dialog', { name: 'Your cup' }).getByRole('button', { name: /Check out/ }).click()
  await page.getByText('When? The Night Shift is only poured after 10pm').waitFor()
  assert.equal(await page.getByText('As soon as you can').count(), 0)
  await page.getByRole('button', { name: /Place order/ }).click()
  await page.waitForFunction(() => location.hash.startsWith('#order-b'))
  assert.equal((await saved()).orders[0].when, '10pm')
})

check('shut for the night: tomorrow’s times', { hash: 'checkout', at: '2027-03-10T23:10:00', seed: { lines: [line('black', 'm')] } }, async ({ page }) => {
  await page.getByText('When? We’re shut for the night, so tomorrow').waitFor()
  assert.equal(await page.locator('.chips').first().locator('b').first().innerText(), '7am')
  await page.getByText('Send the same again every Thursday').waitFor()
})

check('build your own: pull a string, pick from the desk, sign it', { hash: 'strings', on: ['desktop', 'phone', 'small'] }, async ({ page, saved }) => {
  const desk = page.locator('.desk'), tab = (n) => desk.getByRole('tab', { name: n })
  await page.locator('.stage').scrollIntoViewIfNeeded()
  await page.locator('.stage[data-on]').waitFor()
  await page.waitForTimeout(1500)
  const b = await page.locator('.puppet[data-prop=milk]').boundingBox()
  const x = b.x + b.width / 2, y = b.y + b.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  for (let i = 1; i <= 12; i++) { await page.mouse.move(x, y + i * 9); await page.waitForTimeout(16) }
  await page.mouse.up()
  await tab(/^Milk Oat/).waitFor()

  // While the hands are still pouring, nothing you might tap has moved.
  const places = () => page.evaluate(() => [...document.querySelectorAll('.desk button, .desk label')].map((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y + scrollY, r.width] }))
  await page.locator('.stage[data-busy]').waitFor()
  const was = await places()
  for (let i = 0; i < 10; i++) { await page.waitForTimeout(50); assert.deepEqual(await places(), was, 'the desk holds still') }
  assert.ok(await tab(/^Milk Oat/).isVisible(), 'one pull is one change')

  await tab(/^Shots/).click()
  await desk.getByRole('radio', { name: 'Three shots, ₦1,000 more' }).check()
  await tab(/^Shots Three/).press('ArrowRight')
  await tab(/^Ice/).press('ArrowRight')
  await desk.getByRole('radio', { name: 'Honey, ₦300 more' }).check()
  await desk.getByRole('radio', { name: 'Honey, ₦300 more' }).press('ArrowRight')
  await desk.getByRole('radio', { name: 'Caramel, ₦400 more' }).press('ArrowRight')
  await tab(/^Sweet Chocolate/).waitFor()
  await desk.getByLabel('Name on the cup').fill('Not Decaf')
  await desk.getByText('₦5,000').waitFor()
  await desk.getByRole('button', { name: 'Add to your cup' }).click()
  await page.waitForFunction((k) => JSON.parse(localStorage[k] ?? '{}').lines?.length === 1, KEY)
  const l = (await saved()).lines[0]
  assert.equal(l.label, 'Not Decaf')
  assert.deepEqual([l.build.milk, l.build.shots, l.build.sweet], ['oat', 3, 'chocolate'])
  await desk.getByRole('button', { name: 'Surprise me' }).click()
  await tab(/^Milk (Whole|Coconut|None)/).waitFor()
  assert.equal(await tab(/^Shots Three/).count(), 0, 'a surprise changes everything')
})

check('finder: by keyboard, unknown, too far', { hash: 'find' }, async ({ page, saved }) => {
  const box = page.getByRole('combobox', { name: 'Your area in Lagos' })
  await box.fill('zzz')
  await page.getByText('We don’t know “zzz” yet. Try the nearest big area.').waitFor()
  await box.fill('i')
  await box.press('ArrowDown')
  await box.press('Enter')
  await box.fill('gbag')
  await box.press('Enter')
  await page.getByText(/To Gbagada, from our Ikeja GRA shop on Isaac John Street/).waitFor()
  assert.equal((await saved()).area, 'gbagada')
  await box.fill('Sango')
  await box.press('Enter')
  await page.getByText('Too far.').waitFor()
  await page.getByRole('button', { name: 'Order for pickup' }).click()
  await page.waitForFunction(() => location.hash === '#menu')
  assert.deepEqual([(await saved()).way, (await saved()).shop], ['pickup', 'lekki'])
})

check('shades: spin by keyboard and by paint chip', { hash: 'shades' }, async ({ page, saved }) => {
  const dial = page.getByRole('slider', { name: 'Coffee shade' })
  const was = await dial.getAttribute('aria-valuetext')
  await dial.press('ArrowRight')
  assert.notEqual(await dial.getAttribute('aria-valuetext'), was)
  await page.locator('.chart li').first().getByRole('button').click()
  assert.equal(await dial.getAttribute('aria-valuenow'), '1')
  await page.locator('.shade-add').getByRole('button').click()
  await page.waitForFunction((k) => JSON.parse(localStorage[k] ?? '{}').lines?.length === 1, KEY)
  assert.equal((await saved()).lines[0].size, 'm')
})

check('a drink’s own sheet: size, name, how many', { hash: 'menu' }, async ({ page, saved }) => {
  await page.getByRole('button', { name: 'Flat White, details' }).click()
  const sheet = page.getByRole('dialog', { name: 'Flat White' })
  await sheet.getByRole('radio', { name: /^Large/ }).check()
  await sheet.getByLabel('Name on the cup, if you like').fill('Tolu')
  await sheet.getByRole('button', { name: 'One more Flat White' }).click()
  await sheet.getByRole('button', { name: /^Add ₦10,000/ }).click()
  await sheet.waitFor({ state: 'hidden' })
  await page.waitForFunction((k) => JSON.parse(localStorage[k] ?? '{}').lines?.length === 1, KEY)
  const l = (await saved()).lines[0]
  assert.deepEqual([l.size, l.label, l.qty], ['l', 'Tolu', 2])
  await page.getByRole('button', { name: 'Cortado, details' }).click()
  await page.getByRole('dialog', { name: 'Cortado' }).waitFor()
  await page.keyboard.press('Escape')
  await page.getByRole('dialog', { name: 'Cortado' }).waitFor({ state: 'hidden' })
})

check('carry a drink to the cup', { hash: 'menu', on: ['desktop'] }, async ({ page, saved }) => {
  const pic = page.getByRole('button', { name: 'Slow Swirl, details' })
  await pic.scrollIntoViewIfNeeded()
  const from = await pic.boundingBox(), cup = await page.locator('.cup').boundingBox()
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
  await page.mouse.down()
  const to = { x: cup.x + cup.width / 2, y: cup.y + cup.height / 2 }
  for (let i = 1; i <= 20; i++) { await page.mouse.move(from.x + from.width / 2 + (to.x - from.x - from.width / 2) * (i / 20), from.y + from.height / 2 + (to.y - from.y - from.height / 2) * (i / 20)); await page.waitForTimeout(16) }
  await page.mouse.up()
  await page.waitForFunction((k) => JSON.parse(localStorage[k] ?? '{}').lines?.length === 1, KEY)
  assert.equal((await saved()).lines[0].id, 'swirl')
  assert.equal(await page.getByRole('dialog').count(), 0, 'carrying it does not also open it')
})

check('filter and save', { hash: 'menu' }, async ({ page, saved }) => {
  const picks = page.getByRole('group', { name: 'Filter the menu' })
  await picks.getByRole('button', { name: 'Saved' }).click()
  await page.getByText(/Nothing saved yet/).waitFor()
  await picks.getByRole('button', { name: 'Bites' }).click()
  await page.waitForFunction(() => document.querySelectorAll('.cards > li').length === 1)
  await page.getByRole('button', { name: 'Save Butter Croissant' }).click()
  await picks.getByRole('button', { name: 'Saved 1' }).click()
  await page.getByRole('heading', { name: 'Butter Croissant' }).waitFor()
  assert.deepEqual((await saved()).saved, ['croissant'])
})

check('the cup by keyboard: opens, takes the focus, gives it back', { hash: 'menu', on: ['desktop'], seed: { lines: [line('flat', 'm')] } }, async ({ page, saved }) => {
  const open = page.getByRole('button', { name: /Open your cup, 1 inside/ })
  await open.focus()
  await page.keyboard.press('Enter')
  const cup = page.getByRole('dialog', { name: 'Your cup' })
  await cup.waitFor()
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Close your cup')
  await page.keyboard.press('Escape')
  await cup.waitFor({ state: 'detached' })
  assert.match(await page.evaluate(() => document.activeElement.getAttribute('aria-label') ?? ''), /Open your cup/)
  await page.keyboard.press('Enter')
  await cup.getByRole('button', { name: 'One less Flat White' }).click()
  await cup.getByText('Bone dry.').waitFor()
  assert.equal((await saved()).lines.length, 0)
})

check('back, forward, reload and a lost order', { hash: 'menu', seed: { lines: [line('flat', 'm')] } }, async ({ page, saved }) => {
  await page.evaluate(() => scrollBy(0, 700))
  await page.waitForTimeout(400)
  const y = await page.evaluate(() => scrollY)
  await page.evaluate(() => { location.hash = 'checkout' })
  await page.getByRole('heading', { name: 'Nearly yours.' }).waitFor()
  await page.goBack()
  await page.getByRole('heading', { name: 'What are you having?' }).waitFor()
  await page.waitForTimeout(1600)
  assert.ok(Math.abs((await page.evaluate(() => scrollY)) - y) < 80, 'back lands where you were')
  await page.goForward()
  await page.getByRole('heading', { name: 'Nearly yours.' }).waitFor()
  await page.reload()
  await page.getByRole('heading', { name: 'Nearly yours.' }).waitFor()
  assert.equal((await saved()).lines.length, 1, 'the cup survives a reload')
  await page.evaluate(() => { location.hash = 'order-bzz-999' })
  await page.getByRole('heading', { name: 'We can’t find that order.' }).waitFor()
  assert.equal(await page.title(), 'Order BZZ-999, Bloop')
})

check('empty checkout still sells', { hash: 'checkout' }, async ({ page }) => {
  await page.getByRole('heading', { name: 'Nothing to pay for yet.' }).waitFor()
  await page.getByRole('button', { name: 'Add Slow Swirl to your cup' }).click()
  await page.getByRole('heading', { name: 'Nearly yours.' }).waitFor()
})

check('nothing you tap keeps moving, however full the cup', { hash: 'menu', on: ['phone', 'small'], seed: { lines: ['crumble', 'swirl', 'cloud', 'velvet', 'black'].map((id) => line(id, 'm')) } }, async ({ page }) => {
  // A phone held upright: its tilt sensor reports the sideways lean as noise.
  await page.evaluate(() => { setInterval(() => dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 0, beta: 88, gamma: Math.random() * 120 - 60 })), 30) })
  /** How far each thing travels in a second, with the surface of the coffee as the first of them. */
  const travel = (sel) => page.evaluate((sel) => new Promise((done) => {
    const from = performance.now(), seen = new Map()
    const note = (k, ...v) => { const m = seen.get(k) ?? v.map((n) => [n, n]); v.forEach((n, i) => { m[i][0] = Math.min(m[i][0], n); m[i][1] = Math.max(m[i][1], n) }); seen.set(k, m) }
    const look = (now) => {
      const y = document.querySelector('.cup-crema path').getAttribute('d').match(/-?[\d.]+ -?[\d.]+/g).map((s) => +s.split(' ')[1])
      note('surface', y[0], y[Math.floor(y.length / 2)], y[y.length - 1])
      for (const e of document.querySelectorAll(sel)) { const r = e.getBoundingClientRect(); if (r.width) note(e.getAttribute('aria-label') ?? e.textContent, r.left, r.top, r.right, r.bottom) }
      now - from < 1000 ? requestAnimationFrame(look) : done([...seen].map(([k, m]) => [k, Math.max(...m.map(([a, b]) => b - a))]))
    }
    requestAnimationFrame(look)
  }), sel)
  const still = async (what, sel, surface) => { for (const [k, px] of await travel(sel)) assert.ok(px <= (k === 'surface' ? surface : 0.5), `${what}: ${k} moved ${px.toFixed(1)}px`) }

  await page.getByRole('button', { name: /Open your cup, 5 inside/ }).waitFor()
  const card = page.getByRole('button', { name: 'Add Flat White to your cup' })
  await card.click()
  await page.getByRole('button', { name: /Open your cup, 6 inside/ }).waitFor()
  for (const [name, r] of await page.locator('.cup-base :is(.bar-btn, .bar-cup)').evaluateAll((l) => l.map((e) => [e.textContent, e.getBoundingClientRect().toJSON()]))) {
    assert.ok(r.left >= 8 && r.right <= (await page.evaluate(() => innerWidth)) - 8, `“${name}” is ${Math.round(r.left)} to ${Math.round(r.right)}px, off the screen`)
  }
  await page.waitForTimeout(1500)
  await still('the bar', '.cup-base :is(.bar-btn, .bar-cup)', 5)
  await page.getByRole('button', { name: 'Menu', exact: true }).click()
  await page.getByRole('dialog', { name: 'Site menu' }).getByRole('link', { name: 'Book a table' }).waitFor()
  await page.waitForTimeout(900)
  await still('the open menu', '.cup-base :is(.glass-links a, .glass-links button)', 0.5)
})

check('phone menu goes where it says', { on: ['phone'] }, async ({ page }) => {
  for (const [name, id] of [['Book a table', 'stay'], ['The Night Shift', 'night'], ['Find us', 'find']]) {
    await page.getByRole('button', { name: 'Menu', exact: true }).click()
    await page.getByRole('dialog', { name: 'Site menu' }).getByRole('link', { name }).click()
    await page.waitForFunction((id) => { const b = document.getElementById(id)?.getBoundingClientRect(); return b && Math.abs(b.top) < 24 }, id)
  }
})

check('hero: next drink, what’s inside, add', {}, async ({ page, saved }) => {
  const h = page.locator('#top')
  await h.getByRole('button', { name: 'Show Long Black' }).click()
  await h.getByRole('button', { name: 'Show Slow Swirl' }).click()
  await h.getByRole('button', { name: /inside/i }).click()
  await page.waitForTimeout(1200)
  await h.getByRole('button', { name: /^Add/ }).first().click()
  await page.waitForFunction((k) => JSON.parse(localStorage[k] ?? '{}').lines?.length === 1, KEY)
  assert.equal((await saved()).lines[0].id, 'swirl')
})

const SIX = ['crumble', 'swirl', 'cloud', 'velvet', 'black', 'latte'].map((id) => line(id, 'm'))
const ONWAY = { no: 'BNA-421', placed: Date.parse(MORNING + '+01:00'), at: Date.parse(MORNING + '+01:00'), way: 'delivery', when: 'Now', lines: [line('flat', 'm')], sub: 4200, delivery: 1100, total: 5300, pay: 'cash', area: 'surulere', shop: 'yaba', contact: ADA, eta: 28 }
check('the bar fits any window, with a full cup and an order on its way', { hash: 'menu', on: ['desktop'], seed: { lines: SIX, orders: [ONWAY] } }, async ({ page }) => {
  for (const width of [860, 980, 1024, 1180]) {
    await page.setViewportSize({ width, height: 720 })
    await page.waitForTimeout(1000)
    const off = await page.evaluate(() => {
      const glass = document.querySelector('.cup-shell path').getBoundingClientRect(), parts = [...document.querySelectorAll('.cup-base :is(.bar-logo, .bar nav a, .bar-live, .bar-icon, .bar-cup)')]
      return { parts: parts.length, over: parts.filter((e) => { const r = e.getBoundingClientRect(); return r.left < glass.left + 4 || r.right > glass.right - 4 }).map((e) => e.getAttribute('aria-label') ?? (e.textContent || 'Bloop')) }
    })
    assert.deepEqual(off, { parts: 8, over: [] }, `${width}px wide`)
  }
})

check('a new drink slides the bar one way, it never hops', { hash: 'menu', on: ['desktop'] }, async ({ page }) => {
  await page.waitForTimeout(1200)
  for (const [n, name] of ['Caramel Crumble', 'Slow Swirl'].entries()) {
    const hopped = await page.evaluate((name) => new Promise((done) => {
      const parts = [...document.querySelectorAll('.cup-base :is(.bar nav a, .bar-icon)')].map((e) => ({ e, x: e.getBoundingClientRect().left, way: 0 })), out = new Set(), from = performance.now()
      document.querySelector(`#menu [aria-label="Add ${name} to your cup"]`).click()
      const look = (now) => {
        for (const p of parts) {
          const d = p.e.getBoundingClientRect().left - p.x
          if (Math.abs(d) < 0.4) continue
          if (p.way && Math.sign(d) !== p.way) out.add(p.e.getAttribute('aria-label') ?? p.e.textContent)
          p.way = Math.sign(d); p.x += d
        }
        now - from < 1900 ? requestAnimationFrame(look) : done([...out])
      }
      requestAnimationFrame(look)
    }), name)
    await page.getByRole('button', { name: new RegExp(`^Open your cup, ${n + 1} inside`) }).waitFor()
    assert.deepEqual(hopped, [], `while ${name} landed`)
  }
})

check('hero: nothing lies over the cups and buttons, whatever the window', {}, async ({ page, phone }) => {
  await page.waitForTimeout(1600)
  for (const [width, height] of phone ? [[390, 844], [360, 640]] : [[1440, 900], [1366, 768], [1280, 720], [1100, 720], [900, 700]]) {
    await page.setViewportSize({ width, height })
    await page.waitForTimeout(1100)   // the cups glide to their new places
    const covered = await page.evaluate(() => [...document.querySelectorAll('.orbit-ball, .hero-in, .hero-cta .btn')].filter((e) => {
      const b = e.getBoundingClientRect()
      return [[0.5, 0.5], [0.16, 0.5], [0.84, 0.5], [0.5, 0.16], [0.5, 0.84]].some(([x, y]) => !e.contains(document.elementFromPoint(b.left + b.width * x, b.top + b.height * y)))
    }).map((e) => e.getAttribute('aria-label') ?? e.textContent.trim()))
    assert.deepEqual(covered, [], `${width} × ${height}`)
  }
})

check('the film opens and closes', { hash: 'night' }, async ({ page }) => {
  await page.getByRole('button', { name: 'Watch the film' }).click()
  const film = page.getByRole('dialog', { name: 'The Bloop film' })
  await film.waitFor()
  await page.waitForFunction(() => document.querySelector('.film video')?.readyState >= 2 && document.querySelector('.film video').error === null, null)
  await film.getByRole('button', { name: 'Close the film' }).click()
  await film.waitFor({ state: 'detached' })
})

// ------------------------------------------------------------------ the runner
/** Moves the page's clock to a chosen moment and lets it run on from there. */
const clockAt = (iso) => {
  const Real = Date, off = new Real(iso).getTime() - Real.now()
  globalThis.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(Real.now() + off) } static now() { return Real.now() + off } }
}
async function go(browser, base, c) {
  const ctx = await browser.newContext({ ...SCREENS[c.screen], timezoneId: 'Africa/Lagos', locale: 'en-NG', acceptDownloads: true })
  const page = await ctx.newPage()
  const noise = []
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text()) && noise.push(m.text()))
  page.on('pageerror', (e) => noise.push(`${e.name}: ${e.message}`))
  await page.addInitScript(clockAt, c.at ?? MORNING)
  await page.addInitScript(([k, s]) => { if (!localStorage[k]) localStorage[k] = JSON.stringify({ sound: false, ...s }) }, [KEY, c.seed ?? {}])
  page.setDefaultTimeout(6_000)
  const saved = () => page.evaluate((k) => ({ lines: [], orders: [], booking: null, ...JSON.parse(localStorage[k] ?? '{}') }), KEY)
  const t = Date.now()
  let error = null
  try {
    await page.goto(`${base}${c.hash ? `#${c.hash}` : ''}`)
    await page.locator('main section').first().waitFor()
    await c.run({ page, saved, phone: c.screen !== 'desktop' })
    const [w, vw] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth])
    assert.ok(w <= vw, `the page is ${w}px wide on a ${vw}px screen`)
    assert.deepEqual(noise, [], 'nothing in the console')
  } catch (e) {
    error = e
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${c.name.replace(/\W+/g, '-').slice(0, 40)}-${c.screen}.png` }).catch(() => {})
  }
  await ctx.close()
  const label = `${c.name} (${c.screen})`
  console.log(`${error ? '✗' : '✓'} ${label}  ${((Date.now() - t) / 1000).toFixed(1)}s`)
  if (error) console.log(`    ${String(error.message).split('\n').slice(0, 6).join('\n    ')}${noise.length ? `\n    console: ${noise.slice(0, 3).join(' | ')}` : ''}`)
  return !error
}

const todo = checks.filter((c) => !only || `${c.name} ${c.screen}`.toLowerCase().includes(only))
let base = process.env.BASE, server
if (!base) {
  const { preview } = await import('vite')
  server = await preview({ preview: { host: '127.0.0.1', port: 4180 }, logLevel: 'warn' })
  base = server.resolvedUrls.local[0]
}
const browser = await chromium.launch()
let next = 0, bad = 0
await Promise.all(Array.from({ length: Number(process.env.LANES ?? 4) }, async () => { while (next < todo.length) if (!(await go(browser, base, todo[next++]))) bad++ }))
await browser.close()
await server?.close()
console.log(`\n${todo.length - bad} of ${todo.length} passed`)
process.exit(bad ? 1 : 0)
