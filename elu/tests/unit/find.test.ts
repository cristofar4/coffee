import { describe, expect, test } from 'vitest'
import { CATS, PIECES, SIZES, piece, search } from '../../src/data/pieces'
import { FASTEST, FLOOR, OPEN, SLOWEST, TOP, UNDER, apply, deal, extras, weightOf } from '../../src/lib/filter'
import { parse } from '../../src/lib/route'
import { ends, measures, middle, sizeFor } from '../../src/lib/sizes'

describe('asking for clothes in your own words', () => {
  // these are the words the search box types out by itself, so every one of them has to find something
  test.each(['a wedding', 'casual Friday', 'something blue', 'a cold office', 'normal jeans', 'rain', 'the gym', 'Eid', 'a gift', 'senator', 'native', 'shorts', 'plain tee'])('“%s” finds clothes', (q) => { expect(search(q).length).toBeGreaterThan(0) })
  test('accents, capitals and plurals do not matter', () => { expect(search('KAFTANS').length).toBe(search('kaftan').length); expect(search('Káftan').length).toBe(search('kaftan').length) })
  test('senator means kaftans, and jeans means jeans', () => { expect(search('senator').every((p) => p.cat === 'kaftans')).toBe(true); const j = search('normal jeans'); expect(j.length).toBeGreaterThan(4); expect(j.every((p) => p.cat === 'denim')).toBe(true) })
  test('a name beats a synonym', () => { expect(search('royal')[0]!.id).toBe('royal'); expect(search('agbada')[0]!.id).toBe('agbada') })
  test('every word has to fit', () => { const blue = search('blue'); const both = search('blue kaftan'); expect(both.length).toBeGreaterThan(0); expect(both.length).toBeLessThan(blue.length); expect(both.every((p) => p.cat === 'kaftans' && blue.includes(p))).toBe(true) })
  test('nonsense finds nothing, and small talk is not a wish', () => { expect(search('submarine')).toEqual([]); expect(search('i want some clothes please')).toEqual([]); expect(search('   ')).toEqual(PIECES) })
  test('every piece can be found by its own name', () => { for (const p of PIECES) expect(search(p.name).map((x) => x.id), p.name).toContain(p.id) })
})

describe('filters', () => {
  test('wide open shows everything once', () => { const all = apply(OPEN); expect(all.length).toBe(PIECES.length); expect(new Set(all.map((p) => p.id)).size).toBe(PIECES.length); expect(extras(OPEN)).toBe(0) })
  test('type, size, price, days and cloth all hold at the same time', () => {
    for (const cat of CATS) for (const size of SIZES) { const f = { ...OPEN, cat: cat.id, size, max: 75000, days: 5, weight: 'middle' as const }; for (const p of apply(f)) { expect(p.cat).toBe(cat.id); expect(p.sizes).toContain(size); expect(p.price).toBeLessThanOrEqual(75000); expect(p.days).toBeLessThanOrEqual(5); expect(weightOf(p.gsm)).toBe('middle') } }
    expect(extras({ ...OPEN, max: 75000, days: 5, weight: 'light' })).toBe(3)
  })
  test('under ₦50,000 means under', () => { const l = apply({ ...OPEN, tab: 'under' }); expect(l.length).toBeGreaterThan(0); expect(l.every((p) => p.price < UNDER)).toBe(true) })
  test('sorting', () => {
    const up = apply({ ...OPEN, sort: 'low' }).map((p) => p.price); expect(up).toEqual([...up].sort((a, b) => a - b)); expect(up[0]).toBe(FLOOR)
    const down = apply({ ...OPEN, sort: 'high' }).map((p) => p.price); expect(down).toEqual([...up].reverse()); expect(down[0]).toBe(TOP)
    const d = apply({ ...OPEN, sort: 'fast' }).map((p) => p.days); expect(d[0]).toBe(FASTEST); expect(d.at(-1)).toBe(SLOWEST); expect(d).toEqual([...d].sort((a, b) => a - b))
    const first = apply(OPEN); const old = first.findIndex((p) => !p.isNew); expect(first.slice(old).some((p) => p.isNew)).toBe(false)
  })
  test('the shop deals its clothes like cards: the first row is never all one kind, and nobody is left out', () => { const d = deal(PIECES); expect(d.length).toBe(PIECES.length); expect(new Set(d).size).toBe(PIECES.length); expect(new Set(apply(OPEN).slice(0, 3).map((p) => p.cat)).size).toBe(3); expect(deal(PIECES.filter((p) => p.cat === 'denim')).every((p) => p.cat === 'denim')).toBe(true); expect(deal([])).toEqual([]) })
  test('sorting does not disturb the catalogue', () => { const before = PIECES.map((p) => p.id); apply({ ...OPEN, sort: 'low' }); expect(PIECES.map((p) => p.id)).toEqual(before) })
  test('every kind of clothes has something in it', () => { for (const c of CATS) expect(apply({ ...OPEN, cat: c.id }).length, c.name).toBeGreaterThan(0) })
})

describe('links', () => {
  test('pages', () => {
    expect(parse('')).toEqual({ page: 'home' }); expect(parse('#fitting')).toEqual({ page: 'home', at: 'fitting' }); expect(parse('#shop')).toEqual({ page: 'shop' }); expect(parse('#shop-denim')).toEqual({ page: 'shop', cat: 'denim' })
    expect(parse('#wear-sky')).toEqual({ page: 'piece', id: 'sky' }); expect(parse('#checkout')).toEqual({ page: 'checkout' }); expect(parse('#order')).toEqual({ page: 'order' })
  })
  test('wrong links still land somewhere', () => { expect(parse('#shop-hats')).toEqual({ page: 'shop' }); expect(parse('#wear-crown').page).toBe('home'); expect(parse('#%')).toEqual({ page: 'home' }); expect(parse('#%E0%A4%A')).toEqual({ page: 'home' }) })
  test('every piece has a page', () => { for (const p of PIECES) expect(parse(`#wear-${p.id}`)).toEqual({ page: 'piece', id: p.id }) })
})

describe('the tape', () => {
  test('sizes follow on from each other with no gap', () => { for (const p of [piece('sky')!, piece('flare-jean')!]) { const { by } = measures(p); for (let i = 1; i < SIZES.length; i++) expect(by[SIZES[i]!][0]).toBe(by[SIZES[i - 1]!][1]) } })
  test('the middle of every size is that size', () => { for (const p of PIECES) for (const s of SIZES) { const r = sizeFor(p, middle(measures(p).by[s])); expect(r.size).toBe(s); expect(r.cut).toBe(p.sizes.includes(s)) } })
  test('trousers are measured at the waist', () => { for (const p of PIECES) if (/^(Jeans|Shorts|Trousers)/.test(p.gets)) expect(measures(p).name, p.id).toBe('waist'); for (const id of ['agbada', 'railway-set', 'court-set', 'mint-tee']) expect(measures(piece(id)!).name, id).toBe('chest') })
  test('both ends of the tape give a size', () => { for (const p of PIECES) { const { min, max } = ends(p); expect(sizeFor(p, min).size).toBe('S'); expect(sizeFor(p, max - 1).size).toBe('XXL'); expect(sizeFor(p, max + 40).size).toBe('XXL') } })
})
