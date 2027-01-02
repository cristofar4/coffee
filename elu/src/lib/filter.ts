import { CATS, PIECES, search, type Cat, type Piece, type Size } from '../data/pieces'

export type Weight = 'any' | 'light' | 'middle' | 'heavy'
export type Sort = 'new' | 'low' | 'high' | 'fast'
export interface Filter { q: string; tab: 'all' | 'new' | 'under'; cat: Cat | 'all'; size: Size | 'any'; max: number; weight: Weight; days: number; sort: Sort }
export const TOP = Math.max(...PIECES.map((p) => p.price)); export const FLOOR = Math.min(...PIECES.map((p) => p.price)); export const SLOWEST = Math.max(...PIECES.map((p) => p.days)); export const FASTEST = Math.min(...PIECES.map((p) => p.days))
export const UNDER = 50000
export const OPEN: Filter = { q: '', tab: 'all', cat: 'all', size: 'any', max: TOP, weight: 'any', days: SLOWEST, sort: 'new' }

export const weightOf = (gsm: number): Exclude<Weight, 'any'> => (gsm < 200 ? 'light' : gsm <= 320 ? 'middle' : 'heavy')
/** dealt out like cards, one kind after the other, so the first screen is never all kaftans */
export function deal(list: Piece[]): Piece[] {
  const hands = CATS.map((c) => list.filter((p) => p.cat === c.id)); const out: Piece[] = []
  for (let i = 0; out.length < list.length; i++) for (const h of hands) { const p = h[i]; if (p) out.push(p) }
  return out
}
export function apply(f: Filter, list: Piece[] = PIECES): Piece[] {
  const out = (f.q.trim() ? search(f.q, list) : [...list]).filter((p) =>
    (f.cat === 'all' || p.cat === f.cat) && (f.tab !== 'new' || p.isNew) && (f.tab !== 'under' || p.price < UNDER) &&
    (f.size === 'any' || p.sizes.includes(f.size)) && p.price <= f.max && p.days <= f.days && (f.weight === 'any' || weightOf(p.gsm) === f.weight))
  if (f.sort === 'low') return out.sort((a, b) => a.price - b.price)
  if (f.sort === 'high') return out.sort((a, b) => b.price - a.price)
  if (f.sort === 'fast') return out.sort((a, b) => a.days - b.days || a.price - b.price)
  return f.q.trim() ? out : [...deal(out.filter((p) => p.isNew)), ...deal(out.filter((p) => !p.isNew))]
}
/** how many of the tucked-away filters are in use */
export const extras = (f: Filter) => Number(f.max < TOP) + Number(f.weight !== 'any') + Number(f.days < SLOWEST)
