import { MILKS, NIGHT, SWEETS, item, type Build } from '../data/drinks'
import type { Line } from './order'
import { blend, rgb } from './motion'

const COFFEE = '#2a140b'

function hsl([r, g, b]: [number, number, number]): [number, number, number] {
  const [x, y, z] = [r / 255, g / 255, b / 255]
  const max = Math.max(x, y, z), min = Math.min(x, y, z), d = max - min, l = (max + min) / 2
  if (!d) return [0, 0, l]
  const s = d / (1 - Math.abs(2 * l - 1))
  const h = max === x ? ((y - z) / d + 6) % 6 : max === y ? (z - x) / d + 2 : (x - y) / d + 4
  return [h * 60, s, l]
}
function hex(h: number, s: number, l: number) {
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0') }
  return `#${f(0)}${f(8)}${f(4)}`
}

/** Mixes everything in the cup, then deepens it so milk-coloured text always reads on top. */
export function liquidColor(lines: Line[]) {
  if (!lines.length) return COFFEE
  let n = 0
  const sum = [0, 0, 0]
  for (const l of lines) {
    const c = rgb(l.id === 'build' ? '#a5682f' : l.id === NIGHT.id ? NIGHT.color : item(l.id).color)
    n += l.qty
    c.forEach((v, i) => { sum[i]! += v * l.qty })
  }
  const [h, s] = hsl(sum.map((v) => v / n) as [number, number, number])
  const l = hsl(sum.map((v) => v / n) as [number, number, number])[2]
  return hex(h, Math.min(0.72, Math.max(0.42, s)), 0.13 + 0.13 * Math.min(1, l * 1.4))
}

export const SWEET_COLOR: Record<(typeof SWEETS)[number]['id'], string> = { none: 'transparent', honey: '#e39a16', caramel: '#b8621b', chocolate: '#2e120a' }

const MILKY: Record<Build['shots'], number> = { 1: 0.78, 2: 0.6, 3: 0.44, 4: 0.3 }
/** How a drink is mixed, in the terms the live glass understands. */
export function recipe(l: Pick<Line, 'id' | 'build'>) {
  const b = l.build
  if (b) return {
    milk: MILKS.find((m) => m.id === b.milk)!.tint, amount: b.milk === 'none' ? 0 : MILKY[b.shots], dark: (b.shots - 1) / 3,
    sweet: SWEET_COLOR[b.sweet], run: b.sweet === 'none' ? 0 : 1,
  }
  const it = item(l.id)
  return { milk: blend('#fbeedc', it.color, 0.42), amount: it.contains.includes('Milk') ? 0.86 - it.strength * 0.12 : 0, dark: it.strength / 6, sweet: '#b8621b', run: 0 }
}
