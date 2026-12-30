/** Table bookings: which days, which times, and a calendar file. No DOM. */
import { SHOP } from '../config'
import { branch } from '../data/places'
import { clock, minutes, type Booking } from './order'

/** Local date as 2026-12-30, never shifted by the time zone. */
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const fromIso = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y!, m! - 1, d!) }

const FIRST = 8 * 60
const LAST = 20 * 60 + 30
/** Half-hours from 8am to 8:30pm, minus the ones that have gone. In minutes past midnight. */
export function tableTimes(date: string, now: Date): number[] {
  const all = Array.from({ length: (LAST - FIRST) / 30 + 1 }, (_, i) => FIRST + i * 30)
  if (date !== iso(now)) return all
  const from = now.getHours() * 60 + now.getMinutes() + 20
  return all.filter((m) => m >= from)
}
/** A week of days, skipping today once it is too late to sit down. */
export function tableDays(now: Date, n = 7): { iso: string; name: string; day: string }[] {
  const out = []
  for (let i = 0; out.length < n; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)
    const s = iso(d)
    if (!tableTimes(s, now).length) continue
    out.push({ iso: s, name: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-GB', { weekday: 'long' }), day: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) })
  }
  return out
}

/** A calendar entry with a floating local time, so it is right on any phone in Lagos. */
export function ics(b: Booking, stamp: Date) {
  const start = minutes(b.time)
  const at = (m: number) => `${b.date.replaceAll('-', '')}T${String(Math.floor(m / 60)).padStart(2, '0')}${String(m % 60).padStart(2, '0')}00`
  const shop = branch(b.shop)
  const esc = (s: string) => s.replace(/([,;\\])/g, '\\$1')
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${SHOP.name}//Tables//EN`, 'BEGIN:VEVENT',
    `UID:${b.date}-${start}-${b.shop}@bloop`, `DTSTAMP:${stamp.toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    `DTSTART:${at(start)}`, `DTEND:${at(start + 90)}`,
    `SUMMARY:${esc(`${SHOP.name}, table for ${b.people}`)}`, `LOCATION:${esc(`${shop?.street ?? ''}, ${shop?.name ?? ''}, ${SHOP.city}`)}`, `DESCRIPTION:${esc(b.spot)}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n')
}
export { clock }
