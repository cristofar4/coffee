import { describe, expect, test } from 'vitest'
import { PIECES, mustPiece } from '../../src/data/pieces'
import { CUSTOM_FEE, FREE_FROM, STEPS, STEP_MS, ZONES, cleanPhone, countOf, deliveryFee, goodsTotal, layersOf, linePrice, readyIn, stepAt, withAdded, withQty, type Custom, type Line } from '../../src/lib/shop'
import { naira, nairaShort } from '../../src/lib/money'

const mine: Custom = { dye: '#b23a2c', dyeName: 'Camwood', words: 'E go be', ink: '#fbf5e6', align: 'center', wash: 100, stretch: 120 }

describe('the bag', () => {
  test('the same piece in the same size stacks, another size is its own line', () => {
    let b: Line[] = withAdded([], 'sky', 'M'); b = withAdded(b, 'sky', 'M'); b = withAdded(b, 'sky', 'XL')
    expect(b.map((l) => [l.size, l.qty])).toEqual([['M', 2], ['XL', 1]]); expect(countOf(b)).toBe(3)
  })
  test('a hoodie with other words or another dye is another garment', () => {
    let b = withAdded([], 'hoodie', 'L', mine); b = withAdded(b, 'hoodie', 'L', { ...mine }); b = withAdded(b, 'hoodie', 'L', { ...mine, words: 'Small small' }); b = withAdded(b, 'hoodie', 'L')
    expect(b.map((l) => l.qty)).toEqual([2, 1, 1])
  })
  test('quantities stop at 20 and nothing goes below one without leaving', () => {
    let b = withAdded([], 'night', 'S'); const k = b[0]!.key
    for (let i = 0; i < 40; i++) b = withAdded(b, 'night', 'S')
    expect(b[0]!.qty).toBe(20); expect(withQty(b, k, 99)[0]!.qty).toBe(20); expect(withQty(b, k, 0)).toEqual([]); expect(withQty(b, 'other', 0)).toEqual(b)
  })
  test('adding never changes the old list', () => { const a = withAdded([], 'sky', 'M'); const copy = structuredClone(a); withAdded(a, 'sky', 'M'); withQty(a, a[0]!.key, 7); expect(a).toEqual(copy) })
  test('one coloured layer in the hand per garment, in the colour that was ordered', () => {
    const b = withQty(withAdded(withAdded([], 'sky', 'M'), 'hoodie', 'L', mine), 'sky|M|', 2); const l = layersOf(b)
    expect(l.map((x) => x.dye)).toEqual([mustPiece('sky').dye, mustPiece('sky').dye, mine.dye]); expect(new Set(l.map((x) => x.key)).size).toBe(3)
  })
})

describe('the sums', () => {
  test('dyeing and printing is charged per hoodie', () => {
    const one = withAdded([], 'hoodie', 'M', mine)[0]!
    expect(linePrice(one)).toBe(mustPiece('hoodie').price + CUSTOM_FEE); expect(linePrice({ ...one, qty: 3 })).toBe(3 * (mustPiece('hoodie').price + CUSTOM_FEE))
  })
  test('the total is every line added up', () => { const b = PIECES.reduce<Line[]>((a, p) => withAdded(a, p.id, p.sizes[0]!), []); expect(goodsTotal(b)).toBe(PIECES.reduce((s, p) => s + p.price, 0)) })
  test('delivery is free from ₦150,000, not a naira before', () => {
    for (const z of ZONES) { expect(deliveryFee(FREE_FROM - 1, z.id)).toBe(z.fee); expect(deliveryFee(FREE_FROM, z.id)).toBe(0) }
    expect(deliveryFee(0, 'island')).toBe(0); expect(deliveryFee(1000, 'somewhere')).toBe(ZONES[0]!.fee)
  })
  test('the slowest garment decides when the parcel is ready', () => {
    const b = withAdded(withAdded([], 'big-tee', 'M'), 'agbada', 'L'); expect(readyIn(b)).toBe(Math.max(mustPiece('big-tee').days, mustPiece('agbada').days))
    expect(readyIn(withAdded([], 'hoodie', 'M', mine))).toBe(mustPiece('hoodie').days + 1); expect(readyIn([])).toBe(0)
  })
  test('naira are written the way people write them', () => { expect(naira(68000)).toBe('₦68,000'); expect(naira(259.6)).toBe('₦260'); expect(nairaShort(150000)).toBe('₦150k'); expect(nairaShort(2500)).toBe('₦2.5k'); expect(nairaShort(900)).toBe('₦900') })
})

describe('the order', () => {
  test('it moves one step at a time and stops at delivered', () => {
    const o = { placedAt: 1000 }; expect(stepAt(o, 1000)).toBe(0); expect(stepAt(o, 1000 + STEP_MS - 1)).toBe(0); expect(stepAt(o, 1000 + STEP_MS)).toBe(1)
    expect(stepAt(o, 1000 + STEP_MS * 400)).toBe(STEPS.length - 1); expect(stepAt(o, 0)).toBe(0)
  })
  test('Nigerian mobile numbers, however they are typed', () => {
    for (const s of ['08031234567', '0803 123 4567', '0803-123-4567', '+234 803 123 4567', '2348031234567', '+2340 803 123 4567', '8031234567']) expect(cleanPhone(s), s).toBe('08031234567')
    for (const s of ['', '0803123456', '080312345678', '01 234 5678', '0203 123 4567', 'call me', '+44 7700 900123']) expect(cleanPhone(s), s).toBeNull()
  })
})
