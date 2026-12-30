import { describe, expect, it } from 'vitest'
import { clearOfWords, floats, LEVEL, menuLevel, slotWidth, STEP, WORDS } from '../src/components/level'
import { Water } from '../src/lib/water'

describe('the coffee in the navbar', () => {
  const levels = Array.from({ length: 101 }, (_, i) => LEVEL.empty + (LEVEL.room * i) / 100)
  it('never rests on the words', () => {
    for (const l of levels) { const at = clearOfWords(l); expect(at <= WORDS.low || at >= WORDS.high).toBe(true) }
  })
  it('always rises when something is added', () => {
    for (let i = 1; i < levels.length; i++) expect(clearOfWords(levels[i]!)).toBeGreaterThan(clearOfWords(levels[i - 1]!))
  })
  it('is empty when empty and full when full', () => {
    expect(clearOfWords(LEVEL.empty)).toBeCloseTo(LEVEL.empty)
    expect(clearOfWords(LEVEL.empty + LEVEL.room)).toBeCloseTo(LEVEL.empty + LEVEL.room)
  })
})

describe('drinks floating in the bar', () => {
  it('shows them all when there is room', () => expect(floats(4, Infinity, STEP.wide)).toBe(4))
  it('never takes more than it is given', () => {
    for (let room = 0; room < 320; room += 7) for (let n = 0; n <= 12; n++) for (const step of [STEP.phone, STEP.wide]) {
      const shown = floats(n, room, step)
      expect(slotWidth(shown, n - shown, step)).toBeLessThanOrEqual(room)
      expect(shown).toBeLessThanOrEqual(5)
    }
  })
})

describe('the open menu', () => {
  it('covers every link or none of them', () => { expect(menuLevel(0)).toBeLessThan(0.1); expect(menuLevel(1)).toBeGreaterThan(0.8); expect(menuLevel(9)).toBe(menuLevel(1)) })
})

describe('the water', () => {
  const after = (secs: number, hush: number, start: (w: Water) => void) => {
    const w = new Water(44)
    start(w)
    for (let t = 0; t < secs; t += 1 / 60) w.step(1 / 60, hush)
    return Math.max(...Array.from({ length: 21 }, (_, i) => Math.abs(w.at(i / 20))))
  }
  it('is calm again a second and a half after a drink drops in', () => expect(after(1.5, 0, (w) => w.poke(0.5, 465, 0.05))).toBeLessThan(1.5))
  it('lies flat within half a second when there is something to tap', () => expect(after(0.6, 1, (w) => { w.slosh(90); w.poke(0.3, 465, 0.05) })).toBeLessThan(1))
  it('cannot be worked up by scrolling', () => {
    const w = new Water(44)
    let top = 0
    for (let i = 0; i < 240; i++) { w.slosh(33, 48); w.step(1 / 60); top = Math.max(top, Math.abs(w.at(0))) }
    expect(top).toBeLessThan(14)
  })
})
