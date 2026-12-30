/** Pure rules: prices, delivery, opening hours, tracking. No DOM, no storage, all tested. */
import { SHOP } from '../config'
import { BUILD_BASE, ICES, MILKS, NIGHT, SHOTS, SIZES, SWEETS, item, type Build } from '../data/drinks'
import { AREAS, BRANCHES, branch, type Branch, type Place } from '../data/places'

export type Way = 'delivery' | 'pickup' | 'table'
export type Pay = 'card' | 'transfer' | 'cash'

export interface Line {
  /** Same drink made the same way shares a key, so adding it twice bumps the quantity. */
  key: string
  id: string // menu item id, or "build"
  qty: number
  size?: Build['size']
  build?: Build
  /** Name written on the cup. */
  label?: string
}

const find = <T extends { id: string | number }>(list: readonly T[], id: T['id']) => {
  const hit = list.find((o) => o.id === id)
  if (!hit) throw new Error(`Unknown option "${id}"`)
  return hit
}

export function buildPrice(b: Build) {
  return (
    BUILD_BASE + find(SIZES, b.size).add + find(MILKS, b.milk).add + find(SHOTS, b.shots).add + find(ICES, b.ice).add + find(SWEETS, b.sweet).add
  )
}

export function unitPrice(l: Pick<Line, 'id' | 'size' | 'build'>) {
  if (l.build) return buildPrice(l.build)
  const it = item(l.id)
  return it.price + (l.size && it.kind !== 'bite' ? find(SIZES, l.size).add : 0)
}

export const lineKey = (l: Omit<Line, 'key' | 'qty'>) =>
  [l.id, l.size ?? '', l.build ? Object.values(l.build).join('.') : '', (l.label ?? '').trim().toLowerCase()].join('|')

export const subtotal = (lines: Line[]) => lines.reduce((sum, l) => sum + unitPrice(l) * l.qty, 0)
export const count = (lines: Line[]) => lines.reduce((sum, l) => sum + l.qty, 0)
/** How full the cup is: 0 when empty, 1 when delivery becomes free. */
export const fullness = (lines: Line[]) => Math.min(1, subtotal(lines) / SHOP.freeDeliveryAt)

export function addLine(lines: Line[], add: Omit<Line, 'key' | 'qty'>, qty = 1): Line[] {
  const key = lineKey(add)
  return lines.some((l) => l.key === key)
    ? lines.map((l) => (l.key === key ? { ...l, qty: Math.min(20, l.qty + qty) } : l))
    : [...lines, { ...add, key, qty }]
}
export const setQty = (lines: Line[], key: string, qty: number) =>
  qty <= 0 ? lines.filter((l) => l.key !== key) : lines.map((l) => (l.key === key ? { ...l, qty: Math.min(20, qty) } : l))

// ------------------------------------------------------------------ delivery
const rad = (d: number) => (d * Math.PI) / 180
export function km(a: Pick<Place, 'lat' | 'lng'>, b: Pick<Place, 'lat' | 'lng'>) {
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h))
}

/** Beyond this, hot coffee arrives cold, so we say no. */
export const MAX_KM = 14

export interface Quote { shop: Branch; km: number; from: number; to: number; fee: number; tooFar: boolean }

/** Nearest shop, how long the rider takes and what it costs. Roads in Lagos are never straight, hence the 1.35. */
export function quote(to: Pick<Place, 'lat' | 'lng'>): Quote {
  const near = BRANCHES.map((shop) => ({ shop, km: km(shop, to) * 1.35 })).sort((a, b) => a.km - b.km)[0]!
  const mins = 13 + near.km * 2.4
  return {
    shop: near.shop,
    km: Math.max(0.4, Math.round(near.km * 10) / 10),
    from: Math.round(mins),
    to: Math.round(mins + 6 + near.km * 0.5),
    fee: Math.round((700 + near.km * 130) / 50) * 50,
    tooFar: near.km > MAX_KM,
  }
}

export function totals(lines: Line[], way: Way, q: Quote | null) {
  const sub = subtotal(lines)
  const free = sub >= SHOP.freeDeliveryAt
  const delivery = way !== 'delivery' || !q || free ? 0 : q.fee
  return { sub, delivery, free, total: sub + delivery, toFree: Math.max(0, SHOP.freeDeliveryAt - sub) }
}

// ------------------------------------------------------------------ time
/** Works for windows that run past midnight. */
export const within = (hour: number, open: number, close: number) =>
  open < close ? hour >= open && hour < close : hour >= open || hour < close

export function night(now: Date) {
  const { open, close } = SHOP.night
  const h = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600
  const on = within(h, open, close)
  const target = on ? close : open
  let left = target - h
  if (left <= 0) left += 24
  return { on, left: Math.round(left * 3600) }
}

/** Quarter-hour slots from now until closing, after giving the bar time to make it. */
export function slots(now: Date, lead = 20, max = 14): string[] {
  const { open, close } = SHOP.hours
  const out: string[] = []
  const start = now.getHours() * 60 + now.getMinutes() + lead
  for (let m = Math.max(open * 60, Math.ceil(start / 15) * 15); m <= close * 60 - 15 && out.length < max; m += 15) out.push(clock(m))
  return out
}
/** The night menu's quarter-hours, 10pm to 3:45am. In the day they are tonight's. */
export function nightSlots(now: Date, lead = 20, max = 24): string[] {
  const { open, close } = SHOP.night
  const h = now.getHours() * 60 + now.getMinutes()
  const from = open * 60, to = (close + 24) * 60
  const start = Math.max(from, (h < close * 60 ? h + 1440 : h) + lead)
  const out: string[] = []
  for (let m = Math.ceil(start / 15) * 15; m <= to - 15 && out.length < max; m += 15) out.push(clock(m))
  return out
}
/** What can be picked at checkout. Anything from the night menu makes the whole order wait for 10pm. */
export function times(lines: Line[], now: Date): { now: boolean; slots: string[]; day: 'today' | 'tonight' | 'tomorrow' } {
  if (lines.some((l) => l.id === NIGHT.id)) {
    const left = nightSlots(now)
    return { now: night(now).on, slots: left.length ? left : nightSlots(new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12)), day: 'tonight' }
  }
  const h = now.getHours() + now.getMinutes() / 60
  const today = slots(now)
  if (today.length) return { now: h >= SHOP.hours.open, slots: today, day: 'today' }
  return { now: false, slots: slots(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1), 0), day: 'tomorrow' }
}
/** "4:30pm" back to minutes past midnight. */
export function minutes(t: string) {
  const m = /^(\d{1,2})(?::(\d{2}))?(am|pm)$/.exec(t)
  if (!m) return NaN
  return (Number(m[1]) % 12) * 60 + Number(m[2] ?? 0) + (m[3] === 'pm' ? 720 : 0)
}
/** The next time the clock says that. */
export function next(t: string, now: Date) {
  const m = minutes(t)
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, m)
  return d.getTime() < now.getTime() ? new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, m) : d
}
/** Minutes past midnight to "4:15pm". */
export function clock(mins: number) {
  const h = Math.floor(mins / 60) % 24
  const m = Math.floor(mins % 60)
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, '0')}` : ''}${h < 12 ? 'am' : 'pm'}`
}

// ------------------------------------------------------------------ orders
export interface Contact { name: string; phone: string; address: string }
export interface Booking { shop: string; date: string; time: string; people: number; spot: string }
export interface Order {
  no: string
  /** When it was sent, in milliseconds. */
  placed: number
  /** When the bar starts on it. Later than `placed` for anything ordered ahead. */
  at: number
  way: Way
  when: string
  lines: Line[]
  sub: number
  delivery: number
  total: number
  pay: Pay
  area: string | null
  shop: string
  contact: Contact
  /** Minutes from the bar starting to the door, the counter or the table. */
  eta: number
  /** Repeats on the same weekday. */
  weekly?: boolean
}

export const STAGES: Record<Way, { at: number; name: string; say: string }[]> = {
  delivery: [
    { at: 0, name: 'Order in', say: 'The bar has your order.' },
    { at: 0.08, name: 'Grinding', say: 'Beans are going through the grinder.' },
    { at: 0.24, name: 'Pouring', say: 'Milk is meeting coffee.' },
    { at: 0.42, name: 'On the road', say: 'Your rider has left the shop.' },
    { at: 1, name: 'Here', say: 'Go and open the door.' },
  ],
  pickup: [
    { at: 0, name: 'Order in', say: 'The bar has your order.' },
    { at: 0.2, name: 'Grinding', say: 'Beans are going through the grinder.' },
    { at: 0.6, name: 'Pouring', say: 'Milk is meeting coffee.' },
    { at: 1, name: 'Ready', say: 'It is on the counter with your name on it.' },
  ],
  table: [
    { at: 0, name: 'Order in', say: 'The bar has your order.' },
    { at: 0.2, name: 'Grinding', say: 'Beans are going through the grinder.' },
    { at: 0.6, name: 'Pouring', say: 'Milk is meeting coffee.' },
    { at: 1, name: 'On your table', say: 'It is on your table. Come in, sit down.' },
  ],
}
export function stage(o: Pick<Order, 'at' | 'eta' | 'way'>, now: number) {
  const p = Math.min(1, Math.max(0, (now - o.at) / (o.eta * 60_000)))
  const list = STAGES[o.way]
  let i = 0
  list.forEach((s, k) => { if (p >= s.at) i = k })
  return { p, i, stage: list[i]!, list, minsLeft: Math.max(0, Math.ceil(o.eta * (1 - p))) }
}

/** Minutes at the bar: the slowest drink, and a little more for a crowd. */
export const barTime = (lines: Line[]) => Math.max(5, ...lines.map((l) => (l.build ? 5 : item(l.id).ready))) + Math.floor(count(lines) / 4)

export interface Draft { lines: Line[]; way: Way; area: string | null; shop: string; when: string; pay: Pay; contact: Contact; booking: Booking | null; weekly: boolean }

export function makeOrder(d: Draft, now: Date, rand: () => number = Math.random): Order {
  const to = d.way === 'delivery' ? AREAS.find((a) => a.id === d.area) ?? null : null
  const q = to ? quote(to) : null
  const { sub, delivery, total } = totals(d.lines, d.way, q)
  const eta = q ? q.to : barTime(d.lines)
  let due = now.getTime() + eta * 60_000
  if (d.way === 'table' && d.booking) {
    const [y, m, day] = d.booking.date.split('-').map(Number)
    due = new Date(y!, m! - 1, day!, 0, minutes(d.booking.time)).getTime()
  } else if (d.when !== 'Now') due = next(d.when, now).getTime()
  return {
    no: orderNo(rand), placed: now.getTime(), at: Math.max(now.getTime(), due - eta * 60_000), way: d.way, when: d.when, lines: d.lines, sub, delivery, total, pay: d.pay,
    area: to?.id ?? null, shop: q?.shop.id ?? (d.way === 'table' && d.booking ? d.booking.shop : d.shop), contact: d.contact, eta, ...(d.weekly ? { weekly: true } : {}),
  }
}

/** Short, speakable, no look-alike characters. */
export function orderNo(rand: () => number = Math.random) {
  const abc = 'ACDEFHJKMNPRTWXY'
  const pick = () => abc[Math.floor(rand() * abc.length)]
  return `B${pick()}${pick()}-${100 + Math.floor(rand() * 900)}`
}

/** 08031234567, +234 803 123 4567 and 2348031234567 are all the same phone. */
export function phoneOk(raw: string) {
  const d = raw.replace(/\D/g, '')
  return /^0[789]\d{9}$/.test(d) || /^234[789]\d{9}$/.test(d)
}

/** The order as a message, for shops that take them on WhatsApp. */
export function message(o: Order, title: (l: Line) => string, money: (n: number) => string) {
  const where = o.way === 'delivery' ? `Deliver to ${o.contact.address}, ${AREAS.find((a) => a.id === o.area)?.name ?? ''}` : `${o.way === 'table' ? 'At a table in' : 'Pick up from'} ${branch(o.shop)?.name ?? ''}`
  return [
    `${SHOP.name} order ${o.no}`, ...o.lines.map((l) => `${l.qty} x ${title(l)}`), `Total ${money(o.total)} (${o.pay})`,
    `${where}, ${o.when === 'Now' ? 'as soon as you can' : o.when}${o.weekly ? ', every week' : ''}`, `${o.contact.name}, ${o.contact.phone}`,
  ].join('\n')
}
