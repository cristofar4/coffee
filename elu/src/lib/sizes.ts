import { SIZES, type Piece, type Size } from '../data/pieces'

/** body measurements in centimetres: from, up to */
const CHEST: Record<Size, [number, number]> = { S: [84, 92], M: [92, 100], L: [100, 110], XL: [110, 120], XXL: [120, 132] }
const WAIST: Record<Size, [number, number]> = { S: [64, 72], M: [72, 80], L: [80, 90], XL: [90, 100], XXL: [100, 112] }
const LEGS = new Set(['straight-jean', 'stone-jean', 'curve-jean', 'rip-short', 'flare-jean', 'tie-jean', 'wide-trouser'])
export const measures = (p: Pick<Piece, 'id'>) => (LEGS.has(p.id) ? { name: 'waist', by: WAIST } : { name: 'chest', by: CHEST }) as { name: 'waist' | 'chest'; by: Record<Size, [number, number]> }
export const middle = ([a, b]: [number, number]) => Math.round((a + b) / 2)
export const ends = (p: Pick<Piece, 'id'>) => { const { by } = measures(p); return { min: by.S[0], max: by.XXL[1] } }
/** the size for a body, and whether we cut this piece in it */
export function sizeFor(p: Pick<Piece, 'id' | 'sizes'>, cm: number): { size: Size; cut: boolean } {
  const { by } = measures(p); const size = SIZES.find((s) => cm < by[s][1]) ?? 'XXL'
  return { size, cut: p.sizes.includes(size) }
}
