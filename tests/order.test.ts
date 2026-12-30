import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ALL, DEFAULT_BUILD, MENU, SHADES, item } from '../src/data/drinks'
import { AREAS, BRANCHES } from '../src/data/places'
import { SHOP } from '../src/config'
import * as o from '../src/lib/order'
import { naira } from '../src/lib/money'

const line = (id: string, qty = 1, size?: 's' | 'm' | 'l'): o.Line => ({ id, qty, size, key: o.lineKey({ id, size }) })

describe('prices', () => {
  it('charges the menu price for a regular, and adds size to drinks but not to food', () => {
    expect(o.unitPrice(line('black', 1, 'm'))).toBe(3500)
    expect(o.unitPrice(line('black', 1, 's'))).toBe(2900)
    expect(o.unitPrice(line('black', 1, 'l'))).toBe(4300)
    expect(o.unitPrice(line('croissant', 1, 'l'))).toBe(2500)
  })
  it('prices a built glass from its parts', () => {
    expect(o.buildPrice(DEFAULT_BUILD)).toBe(3000 + 500)
    expect(o.buildPrice({ size: 'l', milk: 'oat', shots: 4, ice: 'loads', sweet: 'caramel' })).toBe(3000 + 800 + 600 + 1500 + 400)
  })
  it('formats naira', () => expect(naira(15000)).toBe('₦15,000'))
})

describe('cup', () => {
  it('merges the same drink and keeps different ones apart', () => {
    let l: o.Line[] = []
    l = o.addLine(l, { id: 'flat', size: 'm' })
    l = o.addLine(l, { id: 'flat', size: 'm' })
    l = o.addLine(l, { id: 'flat', size: 'l' })
    l = o.addLine(l, { id: 'flat', size: 'm', label: 'Ada' })
    expect(l.map((x) => x.qty)).toEqual([2, 1, 1])
    expect(o.count(l)).toBe(4)
  })
  it('treats " ada " and "Ada" as the same name on the cup', () => {
    const l = o.addLine(o.addLine([], { id: 'flat', label: 'Ada' }), { id: 'flat', label: ' ada ' })
    expect(l).toHaveLength(1)
  })
  it('removes at zero and stops at twenty', () => {
    const l = o.addLine([], { id: 'flat' })
    expect(o.setQty(l, l[0]!.key, 0)).toEqual([])
    expect(o.setQty(l, l[0]!.key, 99)[0]!.qty).toBe(20)
  })
  it('is full exactly when delivery becomes free', () => {
    expect(o.fullness([])).toBe(0)
    const l = [line('crumble', 3)]
    expect(o.fullness(l)).toBe(1)
    expect(o.totals(l, 'delivery', o.quote(AREAS[0]!)).delivery).toBe(0)
  })
})

describe('delivery', () => {
  it('quotes every area from a real shop, dearer when further', () => {
    for (const a of AREAS) {
      const q = o.quote(a)
      expect(BRANCHES).toContain(q.shop)
      expect(q.to).toBeGreaterThan(q.from)
      expect(q.fee % 50).toBe(0)
    }
    const yaba = o.quote(AREAS.find((a) => a.name === 'Yaba')!)
    const ajah = o.quote(AREAS.find((a) => a.name === 'Ajah')!)
    expect(yaba.shop.id).toBe('yaba')
    expect(yaba.fee).toBeLessThan(ajah.fee)
  })
  it('refuses to send hot coffee to Ikorodu', () => expect(o.quote(AREAS.find((a) => a.name === 'Ikorodu')!).tooFar).toBe(true))
  it('charges nothing for pickup or a table', () => {
    const q = o.quote(AREAS[0]!)
    expect(o.totals([line('flat')], 'pickup', q).delivery).toBe(0)
    expect(o.totals([line('flat')], 'table', q).delivery).toBe(0)
    expect(o.totals([line('flat')], 'delivery', q).total).toBe(4200 + q.fee)
  })
})

describe('time', () => {
  const at = (h: number, m = 0) => new Date(2026, 5, 10, h, m)
  it('runs the night menu past midnight', () => {
    expect(o.night(at(23)).on).toBe(true)
    expect(o.night(at(2)).on).toBe(true)
    expect(o.night(at(4)).on).toBe(false)
    expect(o.night(at(21)).left).toBe(3600)
    expect(o.night(at(23)).left).toBe(5 * 3600)
  })
  it('offers slots on the quarter, after a lead, before closing', () => {
    expect(o.slots(at(9, 2), 20, 3)).toEqual(['9:30am', '9:45am', '10am'])
    expect(o.slots(at(5), 20, 1)).toEqual(['7am'])
    expect(o.slots(at(21, 50))).toEqual([])
  })
})

describe('tracking', () => {
  const base = { at: 0, eta: 20, way: 'delivery' as const }
  it('walks through the stages in order and stops at the door', () => {
    expect(o.stage(base, 0).stage.name).toBe('Order in')
    expect(o.stage(base, 10 * 60_000).stage.name).toBe('On the road')
    const end = o.stage(base, 60 * 60_000)
    expect(end.stage.name).toBe('Here')
    expect(end.minsLeft).toBe(0)
  })
  it('makes order numbers people can read out', () => expect(o.orderNo(() => 0.5)).toMatch(/^B[A-Z]{2}-\d{3}$/))
})

describe('phone numbers', () => {
  it.each(['08031234567', '+234 803 123 4567', '2348031234567', '0901 234 5678'])('accepts %s', (n) => expect(o.phoneOk(n)).toBe(true))
  it.each(['', '12345', '0203 123 4567', '080312345678'])('rejects %s', (n) => expect(o.phoneOk(n)).toBe(false))
})

describe('menu data', () => {
  it('has unique ids and sane numbers', () => {
    expect(new Set(ALL.map((d) => d.id)).size).toBe(ALL.length)
    for (const d of ALL) {
      expect(d.price).toBeGreaterThan(0)
      expect(d.strength).toBeLessThanOrEqual(5)
      expect(d.color).toMatch(/^#[0-9A-F]{6}$/i)
    }
  })
  it('has a photograph for everything on it', () => ALL.forEach((d) => expect(existsSync(`public/img/${d.img}.webp`), d.img).toBe(true)))
  it('points every shade at a drink that exists', () => SHADES.forEach((s) => expect(item(s.drink)).toBeTruthy()))
  it('keeps free delivery reachable', () => expect(SHOP.freeDeliveryAt).toBeLessThan(MENU.reduce((s, d) => s + d.price, 0)))
})

describe('checkout times', () => {
  const at = (h: number, m = 0) => new Date(2027, 0, 6, h, m)
  const day = [line('flat', 1, 'm')]
  const late = [line('night', 1, 'm')]
  it('offers "now" while the shop is open, and later slots today', () => {
    const t = o.times(day, at(16, 2))
    expect(t).toMatchObject({ now: true, day: 'today' })
    expect(t.slots[0]).toBe('4:30pm')
  })
  it('takes orders ahead before opening', () => {
    expect(o.times(day, at(5, 30))).toMatchObject({ now: false, day: 'today' })
    expect(o.times(day, at(5, 30)).slots[0]).toBe('7am')
  })
  it('rolls over to tomorrow once the shop is shut', () => {
    const t = o.times(day, at(22, 30))
    expect(t).toMatchObject({ now: false, day: 'tomorrow' })
    expect(t.slots[0]).toBe('7am')
  })
  it('makes a cup with the night drink in it wait for 10pm', () => {
    expect(o.times(late, at(16))).toMatchObject({ now: false, day: 'tonight' })
    expect(o.times(late, at(16)).slots[0]).toBe('10pm')
    expect(o.times(late, at(23, 50))).toMatchObject({ now: true })
    expect(o.times(late, at(23, 50)).slots[0]).toBe('12:15am')
    expect(o.times(late, at(3, 50)).slots[0]).toBe('10pm')
  })
  it('reads its own clock', () => {
    for (const m of [0, 15, 435, 720, 735, 1425]) expect(o.minutes(o.clock(m))).toBe(m)
    expect(o.next('12:15am', at(23, 50)).getDate()).toBe(7)
    expect(o.next('11pm', at(16)).getDate()).toBe(6)
  })
})

describe('placing an order', () => {
  const now = new Date(2027, 0, 6, 16, 2)
  const draft: o.Draft = { lines: [line('flat', 2, 'm')], way: 'delivery', area: 'surulere', shop: 'lekki', when: 'Now', pay: 'cash', contact: { name: 'Ada', phone: '08031234567', address: '4 Bode Thomas' }, booking: null, weekly: false }
  it('comes from the shop nearest the customer and adds the rider', () => {
    const x = o.makeOrder(draft, now, () => 0)
    expect(x.shop).toBe('yaba')
    expect(x.total).toBe(8400 + x.delivery)
    expect(x.at).toBe(now.getTime())
    expect(x.no).toBe('BAA-100')
  })
  it('starts in time for an order made ahead', () => {
    const x = o.makeOrder({ ...draft, when: '6pm' }, now)
    expect(new Date(x.at + x.eta * 60_000).getHours()).toBe(18)
    expect(o.stage(x, now.getTime()).i).toBe(0)
  })
  it('keeps pickup at the chosen shop, with no delivery fee', () => {
    const x = o.makeOrder({ ...draft, way: 'pickup' }, now)
    expect(x).toMatchObject({ shop: 'lekki', delivery: 0, area: null })
  })
  it('has a table order ready when the table is', () => {
    const x = o.makeOrder({ ...draft, way: 'table', booking: { shop: 'vi', date: '2027-01-08', time: '9:30am', people: 2, spot: 'Window' } }, now)
    expect(x.shop).toBe('vi')
    expect(new Date(x.at + x.eta * 60_000)).toEqual(new Date(2027, 0, 8, 9, 30))
  })
  it('writes itself out as a message', () => {
    const text = o.message(o.makeOrder({ ...draft, weekly: true }, now, () => 0), (l) => item(l.id).name, naira)
    expect(text).toContain('2 x Flat White')
    expect(text).toContain('Deliver to 4 Bode Thomas, Surulere, as soon as you can, every week')
    expect(text).toContain('Ada, 08031234567')
  })
})
