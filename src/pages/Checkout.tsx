/** Checkout. The questions are on the left, and the answers print on a receipt as you give them. */
import { useMemo, useRef, useState, type FormEvent } from 'react'
import { AREAS, BRANCHES, area, branch } from '../data/places'
import { SHOP } from '../config'
import { MENU } from '../data/drinks'
import { fromIso } from '../lib/book'
import { img } from '../lib/img'
import { look, room } from '../lib/look'
import { naira } from '../lib/money'
import { barTime, makeOrder, phoneOk, quote, times, totals, type Order, type Pay, type Way } from '../lib/order'
import { reduced } from '../lib/motion'
import { go } from '../lib/route'
import { sfx } from '../lib/sound'
import { get, set, useStore } from '../lib/store'
import { Add } from '../components/Add'
import { Chips, Tiles } from '../components/Choice'
import { Icon } from '../components/Icon'
import { Receipt } from '../components/Receipt'
import '../styles/checkout.css'

const PAY: { id: Pay; name: string; hint: Record<Way, string> }[] = [
  { id: 'card', name: 'Card', hint: { delivery: 'through Paystack', pickup: 'through Paystack', table: 'through Paystack' } },
  { id: 'transfer', name: 'Bank transfer', hint: { delivery: 'before it leaves', pickup: 'before you come', table: 'before you come' } },
  { id: 'cash', name: 'Cash', hint: { delivery: 'to the rider', pickup: 'at the counter', table: 'at the table' } },
]
type Bad = Partial<Record<'area' | 'address' | 'table' | 'name' | 'phone', string>>

export function Checkout() {
  const lines = useStore((s) => s.lines)
  const [sent, setSent] = useState<Order | null>(null)
  if (!lines.length && !sent) return <Empty />
  return <Form sent={sent} onSend={setSent} />
}

function Form({ sent, onSend }: { sent: Order | null; onSend: (o: Order) => void }) {
  const s = useStore((x) => x)
  const lines = sent?.lines ?? s.lines
  const [now] = useState(() => new Date())
  const [pay, setPay] = useState<Pay>('card')
  const [bad, setBad] = useState<Bad>({})
  const form = useRef<HTMLFormElement>(null)

  const place = area(s.area)
  const q = useMemo(() => (place ? quote(place) : null), [place])
  const t = totals(lines, s.way, q)
  const list = useMemo(() => times(lines, now), [lines, now])
  const slots = [...(list.now ? ['Now'] : []), ...list.slots]
  const when = s.way === 'table' ? s.booking?.time ?? '' : slots.includes(s.when) ? s.when : slots[0]!
  const mins = s.way === 'delivery' ? (q && !q.tooFar ? `${q.from}–${q.to} min` : 'about 25 min') : `${barTime(lines)} min`
  const table = s.booking && `${branch(s.booking.shop)?.name}, ${fromIso(s.booking.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} at ${s.booking.time}`
  const day = useMemo(() => {
    const d = new Date(now)
    if (list.day === 'tomorrow') d.setDate(d.getDate() + 1)
    return d.toLocaleDateString('en-GB', { weekday: 'long' })
  }, [list.day, now])

  const contact = (k: keyof typeof s.contact, v: string) => { set({ contact: { ...s.contact, [k]: v } }); if (bad[k]) setBad({ ...bad, [k]: undefined }) }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (sent) return
    const b: Bad = {}
    if (s.way === 'delivery') {
      if (!place) b.area = 'Which part of Lagos are you in?'
      else if (q?.tooFar) b.area = 'That’s too far for hot coffee. Pick it up instead?'
      if (s.contact.address.trim().length < 5) b.address = 'The rider needs a house number and a street.'
    }
    if (s.way === 'table' && !s.booking) b.table = 'Book a table first, or choose another way.'
    if (!s.contact.name.trim()) b.name = 'What should we write on the cup?'
    if (!phoneOk(s.contact.phone)) b.phone = 'That doesn’t look like a Nigerian number. Try 0803 123 4567.'
    setBad(b)
    const first = Object.keys(b)[0]
    if (first) {
      const el = form.current?.querySelector<HTMLElement>(`[data-f="${first}"]`)
      el?.focus({ preventScroll: true })
      el?.scrollIntoView({ block: 'center', behavior: reduced() ? 'instant' : 'smooth' })
      sfx.remove()
      return
    }
    const { lines: l, way, area: a, shop, booking, weekly } = get()
    const order = makeOrder({ lines: l, way, area: a, shop, when: way === 'table' ? s.booking!.time : when, pay, contact: s.contact, booking, weekly }, new Date())
    onSend(order)
    sfx.pour(1)
    setTimeout(() => {
      set({ orders: [order, ...get().orders].slice(0, 12), lines: [], weekly: false, when: 'Now' })
      go(`order-${order.no.toLowerCase()}`)
    }, reduced() ? 0 : 1350)
  }

  const props = [...new Set(lines.filter((l) => look(l).cutout && !l.build).map((l) => l.id))].slice(0, 2)
  return (
    <section className="co panel clip" style={room(lines[0])} data-sent={!!sent || undefined} aria-labelledby="co-t">
      <h1 id="co-t" tabIndex={-1} data-page-title>Nearly yours.</h1>
      <form className="co-form" id="co" ref={form} onSubmit={submit} noValidate>
        <Tiles legend="How do you want it?" name="way" value={s.way} onChange={(w) => { set({ way: w as Way }); setBad({}) }} options={[
          { id: 'delivery', name: 'Delivery', hint: s.way === 'delivery' ? mins : 'to your door', pic: './img/ways/delivery.webp' },
          { id: 'pickup', name: 'Pick up', hint: `ready in ${barTime(lines)} min`, pic: './img/ways/pickup.webp' },
          { id: 'table', name: 'At my table', hint: s.booking ? s.booking.time : 'book one first', pic: './img/ways/table.webp' },
        ]} />

        {s.way === 'delivery' && (
          <div className="co-where">
            <label className="field">Area
              <select value={s.area ?? ''} data-f="area" aria-invalid={!!bad.area} autoComplete="address-level2" onChange={(e) => { set({ area: e.target.value || null }); setBad({ ...bad, area: undefined }); sfx.pop(1) }}>
                <option value="">Choose…</option>
                {AREAS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </label>
            <label className="field">House, street, landmark
              <input value={s.contact.address} data-f="address" aria-invalid={!!bad.address} autoComplete="street-address" placeholder="12 Adeniran Ogunsanya, by the bakery" onChange={(e) => contact('address', e.target.value)} />
            </label>
            {bad.area && <p className="err" role="alert">{bad.area}</p>}
            {bad.address && <p className="err" role="alert">{bad.address}</p>}
            {q && place && (q.tooFar
              ? <p className="co-note">{place.name} is {q.km} km from our {q.shop.name} shop. <button type="button" onClick={() => { set({ way: 'pickup', shop: q.shop.id }); setBad({}) }}>Pick it up in {q.shop.name}</button></p>
              : <p className="co-note">Coming from our {q.shop.name} shop on {q.shop.street}, {q.km} km away.</p>)}
          </div>
        )}
        {s.way === 'pickup' && (
          <div>
            <Tiles legend="Which shop?" name="shop" value={s.shop} onChange={(shop) => set({ shop })} options={BRANCHES.map((b) => ({ id: b.id, name: b.name, pic: img(b.photo) }))} />
            <p className="co-note">{branch(s.shop)?.street}. Go straight to the counter, no queue.</p>
          </div>
        )}
        {s.way === 'table' && (
          <div className="co-table" data-f="table" tabIndex={-1}>
            {table ? <p>We’ll have it on your table in {table}.</p> : <p>You haven’t booked a table yet. It takes ten seconds.</p>}
            <button type="button" className="btn ghost" onClick={() => go('stay')}>{table ? 'Change the booking' : 'Book a table'}</button>
            {bad.table && <p className="err" role="alert">{bad.table}</p>}
          </div>
        )}

        {s.way !== 'table' && (
          <div>
            <Chips legend={list.day === 'today' ? 'When?' : list.day === 'tonight' ? 'When? The Night Shift is only poured after 10pm' : 'When? We’re shut for the night, so tomorrow'} name="when" value={when} onChange={(w) => set({ when: w })}
              options={slots.map((x) => ({ id: x, name: x === 'Now' ? 'As soon as you can' : x, hint: x === 'Now' ? mins : list.day }))} />
            <label className="switch">
              <input type="checkbox" role="switch" checked={s.weekly} onChange={(e) => { set({ weekly: e.target.checked }); sfx.pop(e.target.checked ? 4 : 0) }} />
              <i /><span>Send the same again every {day}</span>
            </label>
          </div>
        )}

        <div className="co-who">
          <label className="field">Name on the cup<input value={s.contact.name} data-f="name" aria-invalid={!!bad.name} autoComplete="given-name" onChange={(e) => contact('name', e.target.value)} />{bad.name && <span className="err" role="alert">{bad.name}</span>}</label>
          <label className="field">Phone<input value={s.contact.phone} data-f="phone" aria-invalid={!!bad.phone} type="tel" inputMode="tel" autoComplete="tel" placeholder="0803 123 4567" onChange={(e) => contact('phone', e.target.value)} />{bad.phone && <span className="err" role="alert">{bad.phone}</span>}</label>
        </div>

        <div>
          <Chips legend="How will you pay?" name="pay" value={pay} onChange={(p) => setPay(p as Pay)} options={PAY.map((p) => ({ id: p.id, name: p.name, hint: p.hint[s.way] }))} />
          <p className="co-note">{SHOP.name} is a concept store. Nothing is charged, whichever you pick.</p>
        </div>
      </form>

      <div className="co-side">
        <div className="co-props" aria-hidden="true">{props.map((id) => <img key={id} src={img(MENU.find((m) => m.id === id)!.img)} alt="" />)}</div>
        <span className="co-slot" aria-hidden="true" />
        <div className="co-print">
          <Receipt lines={lines} way={s.way} sub={t.sub} delivery={t.delivery} total={t.total} free={t.free} place={place && !q?.tooFar ? place.name : undefined} who={s.contact.name}>
            {!t.free && s.way === 'delivery' && <p className="co-free">{naira(t.toFree)} more and delivery is free. <button type="button" onClick={() => go('menu')}>Add something</button></p>}
            <button className="btn co-go" form="co" disabled={!!sent} data-pour={!!sent || undefined}><span>{sent ? 'Pouring…' : <>Place order <span className="num">{naira(t.total)}</span></>}</span></button>
            <button type="button" className="co-edit" onClick={() => set({ panel: 'cup' })}>Change what’s in the cup</button>
          </Receipt>
        </div>
      </div>
    </section>
  )
}

function Empty() {
  return (
    <section className="co co-none panel clip" style={room({ id: 'cloud' })} aria-labelledby="co-t">
      <h1 id="co-t" tabIndex={-1} data-page-title>Nothing to pay for yet.</h1>
      <p>Your cup is empty. These three go quickest.</p>
      <ul>
        {['swirl', 'flat', 'crumble'].map((id) => {
          const m = MENU.find((x) => x.id === id)!, v = look({ id })
          return <li key={id}><span style={{ background: v.tint }} data-cut={v.cutout || undefined}><img src={v.src} alt="" /></span><b>{m.name}</b><small className="num">{naira(m.price)}</small><Add line={{ id, size: 'm' }} name={m.name} /></li>
        })}
      </ul>
      <button className="btn" onClick={() => go('menu')}>See the whole menu <Icon name="arrow" /></button>
    </section>
  )
}
