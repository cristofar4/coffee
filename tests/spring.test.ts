import { describe, expect, it } from 'vitest'
import { Spring } from '../src/lib/spring'

describe('spring', () => {
  it('settles on its target', () => {
    const s = new Spring(0)
    s.to = 10
    for (let i = 0; i < 240; i++) s.step(1 / 60)
    expect(s.x).toBeCloseTo(10, 2)
  })
  it('survives a frame where the page had no size and the sums came out as NaN', () => {
    const s = new Spring(4)
    s.to = 0 / 0
    s.step(1 / 60)
    expect(s.x).toBe(4)
    s.to = 7
    for (let i = 0; i < 240; i++) s.step(1 / 60)
    expect(s.x).toBeCloseTo(7, 2)
  })
})
