import { useSyncExternalStore } from 'react'
import { mustPiece, piece, type Size } from '../data/pieces'

/** A hoodie that the customer has dyed and printed. */
export interface Custom { dye: string; dyeName: string; words: string; ink: string; align: 'left' | 'center' | 'right'; wash: number; stretch: number }
export interface Line { key: string; id: string; size: Size; qty: number; custom?: Custom }

export interface Zone { id: string; name: string; fee: number; days: string }
export const ZONES: Zone[] = [
  { id: 'mainland', name: 'Lagos Mainland', fee: 2000, days: 'same day once it is ready' },
  { id: 'island', name: 'Lagos Island, Lekki and Ajah', fee: 2500, days: 'same day once it is ready' },
  { id: 'outer', name: 'Ikorodu, Epe and Badagry', fee: 3500, days: 'next day' },
  { id: 'nigeria', name: 'Anywhere else in Nigeria', fee: 5500, days: '2 to 4 days' },
]
export const FREE_FROM = 150000
export const CUSTOM_FEE = 6000

export const STEPS = ['Order received', 'Cut', 'Sewn and pressed', 'With the rider', 'Delivered'] as const

export interface Order {
  id: string; placedAt: number; lines: Line[]; zone: string; name: string; phone: string; address: string; pay: 'door' | 'transfer'
  goods: number; delivery: number; total: number
}
export interface ShopState { lines: Line[]; order: Order | null; open: boolean; lastAdded: string | null }

/* ---------- sums, kept pure so they can be tested ---------- */
export const linePrice = (l: Line) => (mustPiece(l.id).price + (l.custom ? CUSTOM_FEE : 0)) * l.qty
export const goodsTotal = (lines: Line[]) => lines.reduce((s, l) => s + linePrice(l), 0)
export const countOf = (lines: Line[]) => lines.reduce((s, l) => s + l.qty, 0)
export const deliveryFee = (goods: number, zone: string) => (goods === 0 || goods >= FREE_FROM ? 0 : (ZONES.find((z) => z.id === zone) ?? ZONES[0]!).fee)
/** the slowest piece decides when the parcel is ready */
export const readyIn = (lines: Line[]) => lines.reduce((d, l) => Math.max(d, mustPiece(l.id).days + (l.custom ? 1 : 0)), 0)
export const lineKey = (id: string, size: Size, custom?: Custom) => [id, size, custom ? `${custom.dye}.${custom.words}.${custom.ink}.${custom.align}.${custom.wash}.${custom.stretch}` : ''].join('|')

export function withAdded(lines: Line[], id: string, size: Size, custom?: Custom): Line[] {
  const key = lineKey(id, size, custom)
  const has = lines.find((l) => l.key === key)
  if (has) return lines.map((l) => (l.key === key ? { ...l, qty: Math.min(20, l.qty + 1) } : l))
  return [...lines, { key, id, size, qty: 1, ...(custom ? { custom } : {}) }]
}
export const withQty = (lines: Line[], key: string, qty: number) => (qty <= 0 ? lines.filter((l) => l.key !== key) : lines.map((l) => (l.key === key ? { ...l, qty: Math.min(20, qty) } : l)))

/** one colour per garment, oldest first: this is what the hand is holding */
export const layersOf = (lines: Line[]) => lines.flatMap((l) => Array.from({ length: l.qty }, (_, i) => ({ key: `${l.key}#${i}`, line: l.key, dye: l.custom?.dye ?? mustPiece(l.id).dye })))

/** The demo workshop is fast: each step takes this long. */
export const STEP_MS = 14000
export const stepAt = (o: Pick<Order, 'placedAt'>, now: number) => Math.max(0, Math.min(STEPS.length - 1, Math.floor((now - o.placedAt) / STEP_MS)))

/* ---------- phone numbers ---------- */
export function cleanPhone(s: string): string | null {
  const d = s.replace(/[^\d+]/g, '').replace(/^\+?2340?/, '0').replace(/^(?=[789][01]\d{8}$)/, '0')
  return /^0[789][01]\d{8}$/.test(d) ? d : null
}

/* ---------- the store ---------- */
const KEY = 'elu:shop:1'
function read(): Pick<ShopState, 'lines' | 'order'> {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<ShopState> | null
    const ok = (l: Line) => l && piece(l.id) && l.qty > 0
    return { lines: (raw?.lines ?? []).filter(ok), order: raw?.order && raw.order.lines.every(ok) && ZONES.some((z) => z.id === raw.order!.zone) ? raw.order : null }
  } catch { return { lines: [], order: null } }
}
let state: ShopState = { ...(typeof localStorage === 'undefined' ? { lines: [], order: null } : read()), open: false, lastAdded: null }
const subs = new Set<() => void>()
function set(patch: Partial<ShopState>) {
  state = { ...state, ...patch }
  try { localStorage.setItem(KEY, JSON.stringify({ lines: state.lines, order: state.order })) } catch { /* private window: the bag lives until you close it */ }
  subs.forEach((f) => f())
}
export const shop = {
  get: () => state,
  sub: (f: () => void) => { subs.add(f); return () => { subs.delete(f) } },
  add(id: string, size: Size, custom?: Custom) { set({ lines: withAdded(state.lines, id, size, custom), lastAdded: lineKey(id, size, custom) }) },
  qty(key: string, qty: number) { set({ lines: withQty(state.lines, key, qty) }) },
  open(open: boolean) { if (state.open !== open) set({ open }) },
  place(o: Omit<Order, 'id' | 'placedAt' | 'lines' | 'goods' | 'delivery' | 'total'>): Order {
    const goods = goodsTotal(state.lines); const delivery = deliveryFee(goods, o.zone)
    const order: Order = { ...o, id: `ELU-${String(Math.floor(1000 + Math.random() * 9000))}`, placedAt: Date.now(), lines: state.lines, goods, delivery, total: goods + delivery }
    set({ order, lines: [], open: false }); return order
  },
  restore(s: Partial<ShopState>) { set({ lines: s.lines ?? [], order: s.order ?? null }) },
}
export function useShop<T>(pick: (s: ShopState) => T): T { return useSyncExternalStore(shop.sub, () => pick(state), () => pick(state)) }
