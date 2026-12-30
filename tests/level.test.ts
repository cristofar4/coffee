import { describe, expect, it } from 'vitest'
import { clearOfWords, LEVEL, WORDS } from '../src/components/level'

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
