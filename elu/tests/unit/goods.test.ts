import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { LOOKS, RACKS } from '../../src/data/looks'
import { CATS, PIECES, SIZES, piece } from '../../src/data/pieces'
import { SAMPLE } from '../../src/data/said'
import { DYES, INKS, RAW, dip, lines } from '../../src/lib/dyes'

const IMG = join(import.meta.dirname, '../../public/img'); const has = (p: string) => existsSync(join(IMG, `${p}.webp`))
/** width and height out of a WebP header */
function size(p: string): [number, number] {
  const b = readFileSync(join(IMG, `${p}.webp`)); const kind = b.toString('ascii', 12, 16)
  if (kind === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)]
  if (kind === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1] }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]
}

describe('the catalogue', () => {
  test('ids and names are unique, prices and days make sense', () => {
    expect(new Set(PIECES.map((p) => p.id)).size).toBe(PIECES.length); expect(new Set(PIECES.map((p) => p.name)).size).toBe(PIECES.length)
    for (const p of PIECES) { expect(p.price % 1000, p.id).toBe(0); expect(p.price).toBeGreaterThan(0); expect(p.days).toBeGreaterThan(0); expect(p.gsm).toBeGreaterThan(50); expect(CATS.some((c) => c.id === p.cat)).toBe(true); expect(p.dye).toMatch(/^#[0-9a-f]{6}$/i); expect(p.ground).toMatch(/^#[0-9a-f]{6}$/i) }
  })
  test('sizes are in order, with no holes in the middle', () => { for (const p of PIECES) { const at = p.sizes.map((s) => SIZES.indexOf(s)); expect(at.length, p.id).toBeGreaterThan(1); at.forEach((n, i) => { if (i) expect(n, p.id).toBe(at[i - 1]! + 1) }) } })
  test('every photograph is there, in the size the page expects', () => {
    for (const p of PIECES) { for (const x of p.pics) expect(has(`piece/${x}`), `piece/${x}`).toBe(true); expect(size(`card/${p.pics[0]}`), p.id).toEqual([640, 800]); expect(size(`thumb/${p.pics[0]}`), p.id).toEqual([300, 375]) }
  })
  test('no photograph is shipped that nobody uses', () => {
    const src = (function read(d: string): string { return readdirSync(d, { withFileTypes: true }).map((f) => (f.isDirectory() ? read(join(d, f.name)) : readFileSync(join(d, f.name), 'utf8'))).join('\n') })(join(import.meta.dirname, '../../src'))
    const first = new Set(PIECES.map((p) => p.pics[0])); const all = new Set(PIECES.flatMap((p) => p.pics)); const worn = new Set(LOOKS.flatMap((l) => l.pics)); const faces = new Set([...SAMPLE.map((s) => s.face), 'him'])
    for (const dir of readdirSync(IMG)) for (const f of readdirSync(join(IMG, dir))) {
      const n = f.replace('.webp', ''); const used = dir === 'card' || dir === 'thumb' ? first.has(n) : dir === 'piece' ? all.has(n) : dir === 'look' ? worn.has(n) : dir === 'face' ? faces.has(n) || src.includes(`face/${n}`) : dir === 'bag' ? true : src.includes(`'${n}'`) || src.includes(`${dir}/${n}`) || /^(jean|hero-)/.test(n)
      expect(used, `${dir}/${f}`).toBe(true)
    }
  })
  test('the fitting room has three full rails, and every picture stands the same way', () => {
    // seven is the fewest cards that can go round the wheel without one of them being on both sides at once
    for (const r of RACKS) expect(LOOKS.filter((l) => l.rack === r.id).length, r.name).toBeGreaterThanOrEqual(7)
    expect(new Set(LOOKS.map((l) => l.id)).size).toBe(LOOKS.length); expect(new Set(LOOKS.map((l) => l.piece)).size).toBe(LOOKS.length); for (const l of LOOKS) for (const x of l.pics) expect(size(`look/${x}`), x).toEqual([1200, 1800])
    const kind = { kaftans: ['kaftans'], jeans: ['denim'], casual: ['everyday', 'knits'] }; for (const l of LOOKS) expect(kind[l.rack], l.id).toContain(piece(l.piece)!.cat)
    expect(new Set(LOOKS.slice(0, 3).map((l) => l.rack)).size, 'the first three outfits are three different kinds').toBe(3)
  })
  test('looks and comments point at real pieces', () => { for (const l of LOOKS) { expect(piece(l.piece), l.id).toBeTruthy(); for (const x of l.pics) expect(has(`look/${x}`), x).toBe(true) } for (const s of SAMPLE) { expect(piece(s.piece), s.id).toBeTruthy(); expect(has(`face/${s.face}`), s.id).toBe(true) } })
})

describe('the hoodie', () => {
  test('a full dip is the dye, no dip is raw cloth, and half is between', () => { for (const d of DYES) { expect(dip(d.hex, 100)).toBe(d.hex); expect(dip(d.hex, 0)).toBe(RAW); expect([d.hex, RAW]).not.toContain(dip(d.hex, 50)); expect(dip(d.hex, 400)).toBe(d.hex); expect(dip(d.hex, -4)).toBe(RAW) } })
  test('inks can be told apart', () => { expect(new Set(INKS.map((i) => i.hex)).size).toBe(INKS.length) })
  test('words break into at most two balanced lines', () => {
    expect(lines('')).toEqual([]); expect(lines('   ')).toEqual([]); expect(lines('Lagos')).toEqual(['Lagos']); expect(lines('E go')).toEqual(['E go']); expect(lines('Small small')).toEqual(['Small', 'small']); expect(lines('I no dey\n  hurry')).toEqual(['I no dey', 'hurry'])
    for (const w of ['one two three four', 'a bb ccc dddd eeeee', 'Extraordinarily']) { const l = lines(w); expect(l.length).toBeLessThanOrEqual(2); expect(l.join(' ')).toBe(w) }
  })
})
