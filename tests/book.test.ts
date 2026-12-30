import { describe, expect, it } from 'vitest'
import * as b from '../src/lib/book'

describe('table bookings', () => {
  const noon = new Date(2027, 0, 6, 12, 5)
  it('never offers a time that has gone', () => {
    expect(b.tableTimes('2027-01-06', noon)[0]).toBe(12 * 60 + 30)
    expect(b.tableTimes('2027-01-07', noon)[0]).toBe(8 * 60)
  })
  it('skips today once it is too late to sit down', () => {
    expect(b.tableDays(noon)[0]).toMatchObject({ iso: '2027-01-06', name: 'Today' })
    expect(b.tableDays(new Date(2027, 0, 6, 21))[0]).toMatchObject({ iso: '2027-01-07', name: 'Tomorrow' })
    expect(b.tableDays(noon)).toHaveLength(7)
  })
  it('keeps the local date whatever the time zone', () => {
    expect(b.iso(b.fromIso('2027-03-01'))).toBe('2027-03-01')
  })
  it('writes a calendar file with local times', () => {
    const f = b.ics({ shop: 'yaba', date: '2027-01-08', time: '4:30pm', people: 3, spot: 'Window' }, noon)
    expect(f).toContain('DTSTART:20270108T163000\r\n')
    expect(f).toContain('DTEND:20270108T180000\r\n')
    expect(f).toContain('Herbert Macaulay Way\\, Yaba\\, Lagos')
  })
})
