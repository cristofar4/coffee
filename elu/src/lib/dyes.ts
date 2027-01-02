export const DYES = [
  { name: 'Indigo', hex: '#2a3bc4' }, { name: 'Camwood', hex: '#b23a2c' }, { name: 'Turmeric', hex: '#e2a41c' }, { name: 'Palm', hex: '#4c6b3d' }, { name: 'Coal', hex: '#2b2c33' }, { name: 'Sky', hex: '#8fbdf0' },
] as const
export const INKS = [{ name: 'Cream', hex: '#fbf5e6' }, { name: 'Night', hex: '#14172b' }, { name: 'Orange', hex: '#f2853a' }, { name: 'Lilac', hex: '#c9b6f2' }] as const
export const RAW = '#f4f2ec'
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
/** weaker dye lets more of the raw cloth through: 0 is undyed, 100 is a full dip */
export function dip(hex: string, strength: number, base = RAW): string { const a = rgb(base); const b = rgb(hex); const t = Math.max(0, Math.min(100, strength)) / 100; return `#${a.map((v, i) => Math.round(v + (b[i]! - v) * t).toString(16).padStart(2, '0')).join('')}` }
/** up to two lines, split at the space that balances them best */
export function lines(words: string): string[] { const w = words.trim().replace(/\s+/g, ' '); if (w.length <= 5 || !w.includes(' ')) return w ? [w] : []; let best = [w]; let d = Infinity; for (let i = 0; i < w.length; i++) if (w[i] === ' ') { const k = Math.abs(i - (w.length - i - 1)); if (k < d) { d = k; best = [w.slice(0, i), w.slice(i + 1)] } } return best }
