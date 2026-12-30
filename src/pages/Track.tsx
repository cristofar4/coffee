/** Watch it being made: the glass fills as the order moves along, and the rider crosses the page behind it. */
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { SHOP } from '../config'
import { ICES } from '../data/drinks'
import { area, branch } from '../data/places'
import { surfaceY, wallX } from '../lib/brew'
import { look, room } from '../lib/look'
import { recipe } from '../lib/liquid'
import { naira } from '../lib/money'
import { clock, message, stage, type Order } from '../lib/order'
import { clamp, reduced, useFrame } from '../lib/motion'
import { go } from '../lib/route'
import { sfx } from '../lib/sound'
import { Spring } from '../lib/spring'
import { get, set, useStore } from '../lib/store'
import { img } from '../lib/img'
import { Glass, type GlassHandle } from '../components/Glass'
import { Receipt } from '../components/Receipt'
import '../styles/track.css'

const PAID = { card: 'Card', transfer: 'Bank transfer', cash: 'Cash' }
/** Never quite empty at the start, right to the top at the end. */
const level = (p: number) => 0.07 + p * 0.93

export function Track({ no }: { no: string }) {
  const order = useStore((s) => s.orders.find((o) => o.no === no))
  return order ? <Live order={order} key={no} /> : <Lost />
}

function Live({ order: o }: { order: Order }) {
  const others = useStore((s) => s.orders)
  const [now, setNow] = useState(() => Date.now())
  const glass = useRef<GlassHandle>(null)
  const root = useRef<HTMLElement>(null)
  const s = stage(o, now)
  const done = s.p >= 1
  const ahead = now < o.at
  const lead = o.lines[0]!
  const lvl = useRef(new Spring(0.02, 5, 4.2))
  const was = useRef(s.i)

  useEffect(() => {
    if (done) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [done])
  useEffect(() => {
    if (was.current === s.i) return
    was.current = s.i
    glass.current?.stir(1.3)
    done ? sfx.burst() : sfx.cord(s.i + 1)
  }, [s.i, done])

  const mix = recipe(lead)
  useFrame(root, (dt, t) => {
    const l = lvl.current
    l.to = level(stage(o, Date.now()).p)
    reduced() ? l.jump() : l.step(dt)
    const moving = clamp(Math.abs(l.v) * 5, 0, 1)
    glass.current?.frame(dt, t, { ...mix, level: clamp(l.x), tilt: Math.sin(t * 2.2) * 0.012 * moving, wave: 0.16 + moving * 0.7 })
  })

  /** Nobody is going to wait half an hour to see a concept store finish an order. */
  const skip = () => {
    const nxt = s.list[s.i + 1]
    if (!nxt) return
    const at = Date.now() - nxt.at * o.eta * 60_000 - 1
    set((st) => ({ orders: st.orders.map((x) => (x.no === o.no ? { ...x, at } : x)) }))
    setNow(Date.now())
    glass.current?.stir(1.6)
    sfx.pour(0.7)
  }
  const to = area(o.area), shop = branch(o.shop)
  const day = new Date(o.placed).toLocaleDateString('en-GB', { weekday: 'long' })
  const start = new Date(o.at)
  const ride = clamp((s.p - 0.42) / 0.58)
  const again = () => { set({ lines: o.lines, way: o.way, panel: 'cup' }); sfx.add() }

  return (
    <section className="track panel clip" ref={root} style={{ ...room(lead), '--ride': ride } as CSSProperties} aria-labelledby="track-t">
      <div className="track-copy">
        <p className="track-no">Order {o.no}</p>
        <h1 id="track-t" tabIndex={-1} data-page-title>{ahead ? `We start at ${clock(start.getHours() * 60 + start.getMinutes())}.` : s.stage.say}</h1>
        <p className="track-left" role="status">{done ? 'Mind the lid, it’s hot.' : ahead ? `So it’s fresh at ${o.when}.` : <><b className="num">{s.minsLeft}</b> {s.minsLeft === 1 ? 'minute' : 'minutes'} to go</>}</p>
        <div className="track-acts">
          {!done && <button className="btn track-main" onClick={skip}>Skip ahead</button>}
          {done && <button className="btn track-main" onClick={again}>Same again</button>}
          {SHOP.whatsapp && <a className="btn ghost" target="_blank" rel="noreferrer" href={`https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(message(o, (l) => look(l).title, naira))}`}>Send it on WhatsApp</a>}
          <button className="btn ghost" onClick={() => go('menu')}>Back to the menu</button>
        </div>
        <p className="track-small">This is a concept store, so no real coffee is on its way and nothing was charged.{!done && ' Skip ahead to see how it ends.'}</p>
        {others.length > 1 && <p className="track-small">Earlier: {others.filter((x) => x.no !== o.no).slice(0, 3).map((x) => <a key={x.no} href={`#order-${x.no.toLowerCase()}`}>{x.no}</a>)}</p>}
      </div>

      {o.way === 'delivery' && (
        <div className="track-road" aria-hidden="true">
          <span className="track-line" /><span className="track-line gone" />
          <b className="track-end a">{shop?.name}</b><b className="track-end b">{to?.name}</b>
          <img src={img('scene/scooter')} alt="" data-on={(ride > 0 && ride < 1) || undefined} />
        </div>
      )}

      <div className="track-glass">
        <span className="track-shade" aria-hidden="true" />
        <Glass ref={glass} cubes={lead.build ? ICES.find((i) => i.id === lead.build!.ice)!.cubes : 2} label={lead.label ?? o.contact.name.trim().split(/\s+/)[0]}>
          <ol>
            {s.list.map((x, i) => {
              const y = surfaceY(level(x.at))
              return <li key={x.name} data-done={i <= s.i || undefined} aria-current={i === s.i ? 'step' : undefined} style={{ top: `${y * 100}%`, left: `${wallX(y) * 100 + 1.5}%` }}>{x.name}</li>
            })}
          </ol>
        </Glass>
      </div>

      <div className="track-ticket">
        <Receipt lines={o.lines} way={o.way} sub={o.sub} delivery={o.delivery} total={o.total} free={!o.delivery} place={to?.name} who={o.contact.name} code={o.no}
          facts={[
            ['To', o.way === 'delivery' ? `${o.contact.address}, ${to?.name}` : `${shop?.name}, ${shop?.street}`],
            ['When', <>{o.when === 'Now' ? 'As soon as we can' : o.when}{o.weekly && <>, and every {day}. <button onClick={() => { set({ orders: get().orders.map((x) => (x.no === o.no ? { ...x, weekly: false } : x)) }); sfx.remove() }}>Stop repeating</button></>}</>],
            ['Paying', PAID[o.pay]],
          ]} />
      </div>
    </section>
  )
}

function Lost() {
  return (
    <section className="track track-lost panel clip" style={room({ id: 'black' })} aria-labelledby="track-t">
      <h1 id="track-t" tabIndex={-1} data-page-title>We can’t find that order.</h1>
      <p>Orders are kept on the phone or computer that made them. Try the one you ordered from.</p>
      <button className="btn white" onClick={() => go('menu')}>See the menu</button>
    </section>
  )
}
