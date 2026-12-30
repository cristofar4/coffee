import { SHOP } from '../config'
import { item } from '../data/drinks'
import { area } from '../data/places'
import { naira } from '../lib/money'
import { quote, subtotal, totals, unitPrice, type Line } from '../lib/order'
import { cup, set, useStore } from '../lib/store'
import { look } from '../lib/look'
import { sfx } from '../lib/sound'
import { go } from '../lib/route'
import { Icon } from './Icon'
import { Stepper } from './Stepper'
import { LEVEL } from './level'

const MARKS = [5000, 10000, SHOP.freeDeliveryAt]
/** Things people add on the way out. */
const EXTRAS = ['croissant', 'espresso', 'zobo'] as const

/** The tall glass. Drawn twice by the navbar: once in ink on milk, once in milk on coffee. */
export function CupPanel({ ghost = false }: { ghost?: boolean }) {
  const lines = useStore((s) => s.lines)
  const areaId = useStore((s) => s.area)
  const place = area(areaId)
  const q = place ? quote(place) : null
  const t = totals(lines, 'delivery', q)
  const extra = EXTRAS.map(item).find((e) => !lines.some((l) => l.id === e.id))

  return (
    <div className="glass" role="dialog" aria-label="Your cup" inert={ghost || undefined}>
      <div className="glass-marks" aria-hidden="true">
        {MARKS.map((m) => (
          <span key={m} style={{ bottom: `${(LEVEL.empty + LEVEL.room * (m / SHOP.freeDeliveryAt)) * 100}%` }}>
            {m === SHOP.freeDeliveryAt ? 'free delivery' : `${SHOP.currency}${m / 1000}k`}
          </span>
        ))}
      </div>
      <div className="glass-head">
        <h2>Your cup</h2>
        <button className="glass-x" onClick={() => set({ panel: 'bar' })} aria-label="Close your cup" data-first><Icon name="close" /></button>
      </div>

      {lines.length ? (
        <ul className="glass-list" data-lenis-prevent onScroll={(e) => {
          const twin = document.querySelector('.cup-ghost .glass-list')
          if (twin && !ghost) twin.scrollTop = e.currentTarget.scrollTop
        }}>
          {lines.map((l) => <Row key={l.key} line={l} />)}
          {extra && subtotal(lines) < SHOP.freeDeliveryAt && (
            <li className="glass-extra">
              <button onClick={() => { cup.add({ id: extra.id }); sfx.add() }}><Icon name="plus" size={16} /> Add {extra.name.toLowerCase() === 'espresso' ? 'an espresso' : `a ${extra.name.toLowerCase()}`} <span className="num">{naira(extra.price)}</span></button>
            </li>
          )}
        </ul>
      ) : (
        <div className="glass-empty">
          <p className="big">Bone dry.</p>
          <p>Pick a drink and it will splash in here. The fuller the cup, the closer you are to free delivery.</p>
          <button className="btn flip" onClick={() => { set({ panel: 'bar' }); go('menu') }}>See the menu</button>
        </div>
      )}

      {lines.length > 0 && (
        <div className="glass-foot">
          <p>{t.free ? 'The cup is full, so delivery is on us.' : <><b className="num">{naira(t.toFree)}</b> more and delivery is free.</>}</p>
          <dl>
            <dt>Drinks and bites</dt><dd className="num">{naira(t.sub)}</dd>
            <dt>{place ? `Delivery to ${place.name}` : 'Delivery'}</dt><dd className="num">{q?.tooFar ? 'Pickup only' : t.free ? 'Free' : q ? naira(t.delivery) : 'At checkout'}</dd>
          </dl>
          <button className="btn flip" onClick={() => { set({ panel: 'bar' }); go('checkout') }}>Check out <span className="num">{naira(q?.tooFar ? t.sub : t.total)}</span><Icon name="arrow" /></button>
        </div>
      )}
    </div>
  )
}

function Row({ line }: { line: Line }) {
  const v = look(line)
  return (
    <li className="glass-row">
      <span className="glass-pic" style={{ background: v.tint }} data-cut={v.cutout || undefined}><img src={v.src} alt="" /></span>
      <div>
        <h3>{v.title}</h3>
        {v.detail && <p>{v.detail}</p>}
        <div className="glass-act">
          <Stepper value={line.qty} label={v.title} onChange={(n) => { cup.qty(line.key, n); n > line.qty ? sfx.add() : sfx.remove() }} />
          <span className="num">{naira(unitPrice(line) * line.qty)}</span>
        </div>
      </div>
    </li>
  )
}
