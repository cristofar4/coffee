/**
 * Book a table. The slider is the sun: drag the time and the light, the shadows and the sky move with it.
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { BRANCHES, branch } from '../data/places'
import { clock, fromIso, ics, tableDays, tableTimes } from '../lib/book'
import { phoneOk } from '../lib/order'
import { img } from '../lib/img'
import { blend, clamp } from '../lib/motion'
import { sfx } from '../lib/sound'
import { set, useStore } from '../lib/store'
import { Chips, Tiles } from '../components/Choice'
import { Icon } from '../components/Icon'
import { Sitter } from '../components/Sitter'
import { Stepper } from '../components/Stepper'
import '../styles/stay.css'

const SPOTS = ['Window', 'Long table', 'Garden', 'Quiet corner'] as const
/** The sky through the day: time in minutes, colour at the top, colour at the table. */
const SKY = [[480, '#e4eefa', '#f6efe6'], [660, '#f7fafc', '#e3e9ef'], [900, '#fbfaf6', '#ebe6df'], [1050, '#fff0d9', '#f5cfae'], [1140, '#f3cdbd', '#caa7bb'], [1230, '#9aa3c9', '#5c628f']] as const
function sky(m: number): [string, string] {
  const i = Math.max(0, SKY.findIndex((s, k) => m >= s[0] && m <= (SKY[k + 1]?.[0] ?? Infinity)))
  const a = SKY[i]!, b = SKY[i + 1] ?? a
  const t = b === a ? 0 : (m - a[0]) / (b[0] - a[0])
  return [blend(b[1], a[1], t), blend(b[2], a[2], t)]
}

export function Stay() {
  const root = useRef<HTMLElement>(null)
  const done = useRef<HTMLDivElement>(null)
  const booking = useStore((s) => s.booking)
  const contact = useStore((s) => s.contact)
  const near = useStore((s) => s.shop)
  const [now] = useState(() => new Date())
  const days = useMemo(() => tableDays(now), [now])
  const [date, setDate] = useState(days[0]!.iso)
  const times = useMemo(() => tableTimes(date, now), [date, now])
  const [want, setWant] = useState(990)
  const [shop, setShop] = useState(near)
  const [people, setPeople] = useState(2)
  const [spot, setSpot] = useState<string>(SPOTS[0])
  const [bad, setBad] = useState<{ name?: string; phone?: string }>({})
  const [seen, setSeen] = useState(false)
  // Nearest free half-hour to what was asked for, so changing day never loses the time.
  const at = times.reduce((a, b, i) => (Math.abs(b - want) < Math.abs(times[a]! - want) ? i : a), 0)
  const time = times[at]!
  const [top, low] = sky(time)
  const sun = clamp((time - 480) / 750)

  useEffect(() => {
    const io = new IntersectionObserver((all) => { const e = all.at(-1); if (e?.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.2 })
    io.observe(root.current!)
    return () => io.disconnect()
  }, [])

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const err: typeof bad = {}
    if (!contact.name.trim()) err.name = 'We need a name to put on the table.'
    if (!phoneOk(contact.phone)) err.phone = 'That doesn’t look like a Nigerian number. Try 0803 123 4567.'
    setBad(err)
    const first = err.name ? 'name' : err.phone ? 'tel' : null
    if (first) { e.currentTarget.querySelector<HTMLInputElement>(`[autocomplete="${first}"]`)?.focus(); return }
    set({ booking: { shop, date, time: clock(time), people, spot } })
    sfx.pour(0.8)
    setTimeout(() => done.current?.focus(), 60)
  }
  const [failed, setFailed] = useState(false)
  const calendar = () => {
    try {
      const url = URL.createObjectURL(new Blob([ics(booking!, new Date())], { type: 'text/calendar' }))
      const a = Object.assign(document.createElement('a'), { href: url, download: 'bloop-table.ics' })
      document.body.append(a); a.click(); a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 4000)
    } catch { setFailed(true) }
  }
  const day = booking && fromIso(booking.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <section className="stay panel clip" id="stay" ref={root} data-seen={seen || undefined} data-dusk={time >= 1170 || undefined} aria-labelledby="stay-t" style={{ '--top': top, '--low': low, '--sun': sun } as CSSProperties}>
      <svg className="stay-ribbon" viewBox="0 0 1400 980" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path pathLength={1} d="M-80 372C170 520 520 520 860 412 1190 310 1330 150 1180 20 1040 -96 850 -30 880 130 912 300 1230 330 1500 230" /><path pathLength={1} d="M1500 560C1330 560 1210 650 1240 800 1262 900 1340 960 1480 1000" />
      </svg>
      <div className="stay-table" aria-hidden="true" />

      <div className="stay-title">
        <h2 id="stay-t">Stay<br />a while.</h2>
        <p>Fast Wi-Fi, a socket at every seat, and nobody rushing you.</p>
      </div>

      <div className="stay-scene" aria-hidden="true">
        <span className="stay-shadow a" /><span className="stay-shadow b" />
        <img className="stay-glass" src={img('scene/iced')} alt="" loading="lazy" />
        <img className="stay-ice one" src={img('parts/ice4')} alt="" loading="lazy" /><img className="stay-ice two" src={img('parts/ice1')} alt="" loading="lazy" />
        <Sitter />
      </div>

      {booking ? (
        <div className="book book-done" ref={done} tabIndex={-1} role="status">
          <p className="book-tick"><Icon name="check" size={30} /></p>
          <h3>Your table is saved.</h3>
          <dl>
            <div><dt>Where</dt><dd>{branch(booking.shop)?.name}, {branch(booking.shop)?.street}</dd></div>
            <div><dt>When</dt><dd>{day}, {booking.time}</dd></div>
            <div><dt>Who</dt><dd>{contact.name.trim() || 'You'}{booking.people > 1 ? `, party of ${booking.people}` : ', just you'}</dd></div>
            <div><dt>Seat</dt><dd>{booking.spot}</dd></div>
          </dl>
          <p className="book-small">We hold it for fifteen minutes. This is a concept store, so no real chair has your name on it yet.</p>
          <div className="book-acts">
            <button className="btn" onClick={calendar}>Add to calendar</button>
            <button className="btn ghost" onClick={() => { set({ booking: null }); sfx.remove() }}>Cancel it</button>
          </div>
          {failed && <p className="err" role="alert">Your browser wouldn’t save the file. The details above are all you need.</p>}
        </div>
      ) : (
        <form className="book" onSubmit={submit} noValidate aria-label="Book a table">
          <Tiles legend="Which shop?" name="shop" value={shop} onChange={setShop} options={BRANCHES.map((b) => ({ id: b.id, name: b.name, pic: img(b.photo) }))} />
          <p className="book-note">{branch(shop)?.street}. {branch(shop)?.seats}.</p>

          <Chips legend="Which day?" name="day" value={date} onChange={setDate} options={days.map((d) => ({ id: d.iso, name: d.name, hint: d.day }))} />

          <div className="book-time">
            <label htmlFor="stay-time">What time?</label>
            <output className="num" htmlFor="stay-time">{clock(time)}</output>
            <input id="stay-time" type="range" min={0} max={times.length - 1} value={at} aria-valuetext={clock(time)} style={{ '--p': `${(at / Math.max(1, times.length - 1)) * 100}%` } as CSSProperties} onChange={(e) => { setWant(times[+e.target.value]!); sfx.tick() }} />
          </div>

          <div className="book-row">
            <div className="book-people"><span>How many?</span><Stepper value={people} min={1} max={8} label="guest" onChange={(n) => { setPeople(n); sfx.pop(n) }} /></div>
            <label className="field book-spot">Where in the shop?
              <select value={spot} onChange={(e) => setSpot(e.target.value)}>{SPOTS.map((s) => <option key={s}>{s}</option>)}</select>
            </label>
          </div>

          <div className="book-row">
            <label className="field">Name<input autoComplete="name" value={contact.name} aria-invalid={!!bad.name} onChange={(e) => { set({ contact: { ...contact, name: e.target.value } }); setBad({ ...bad, name: undefined }) }} />{bad.name && <span className="err" role="alert">{bad.name}</span>}</label>
            <label className="field">Phone<input autoComplete="tel" type="tel" inputMode="tel" placeholder="0803 123 4567" value={contact.phone} aria-invalid={!!bad.phone} onChange={(e) => { set({ contact: { ...contact, phone: e.target.value } }); setBad({ ...bad, phone: undefined }) }} />{bad.phone && <span className="err" role="alert">{bad.phone}</span>}</label>
          </div>
          <button className="btn book-go">Save my table</button>
        </form>
      )}
    </section>
  )
}
