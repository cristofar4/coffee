/** Four ways to get it. The open one is a photo card; the rest wait below as pills, and a pill's round picture grows into the card. */
import { useRef, useState } from 'react'
import { SHOP } from '../config'
import { count, night, within } from '../lib/order'
import { go } from '../lib/route'
import { sfx } from '../lib/sound'
import { get, set } from '../lib/store'
import { Icon, type IconName } from '../components/Icon'
import '../styles/ways.css'

const WAYS: { id: string; icon: IconName; name: string; hint: string; say: string; act: string; focus: string; run: () => void }[] = [
  { id: 'delivery', icon: 'bike', name: 'Delivery', hint: 'about 25 min', say: 'The rider leaves the nearest shop as soon as the lid clicks. Follow it from the grinder to your gate.', act: 'Order delivery', focus: '46% 50%', run: () => start('delivery') },
  { id: 'pickup', icon: 'bag', name: 'Pick up', hint: 'ready in 5', say: 'Order while you’re still in traffic. It’ll be on the counter with your name on it.', act: 'Order ahead', focus: '50% 40%', run: () => start('pickup') },
  { id: 'table', icon: 'chair', name: 'Take a table', hint: 'free to book', say: 'Pick a seat and a time. The first cup starts when you walk in.', act: 'Book a table', focus: '50% 60%', run: () => go('stay') },
  { id: 'weekly', icon: 'repeat', name: 'Every week', hint: 'stop any time', say: 'Same order, same hour, every week. One less thing to remember on a Monday.', act: 'Set it up', focus: '58% 50%', run: () => { set({ weekly: true }); start('delivery') } },
]
function start(way: 'delivery' | 'pickup') {
  set({ way })
  go(count(get().lines) ? 'checkout' : 'menu')
}

export function Ways() {
  const [on, setOn] = useState(0)
  const list = useRef<HTMLUListElement>(null)
  // The open card always comes first; the others keep their order.
  const slot = (i: number) => (i === on ? 0 : i < on ? i + 1 : i)
  const now = new Date()
  const open = within(now.getHours() + now.getMinutes() / 60, SHOP.hours.open, SHOP.hours.close)
  const pick = (i: number) => {
    setOn(i)
    sfx.cord(i + 1)
    list.current?.querySelector<HTMLElement>(`[data-i="${i}"] .way-act`)?.focus({ preventScroll: true })
  }
  return (
    <section className="ways" id="ways" aria-labelledby="ways-t">
      <div className="ways-copy">
        <h2 id="ways-t">Four ways to get it.</h2>
        <p>From the sofa, from the car, from a window seat, or without thinking about it at all.</p>
        <p className="ways-open"><i data-on={open || undefined} />{open ? 'All four shops are open until 10pm' : night(now).on ? 'Only the night bar is open, until 4am' : 'Shops open at 7am. You can order ahead now'}</p>
      </div>
      <ul className="ways-list" ref={list}>
        {WAYS.map((w, i) => {
          const s = slot(i), big = !s
          return (
            <li key={w.id} className="way" data-i={i} data-slot={s} data-big={big || undefined}>
              <span className="way-pic" aria-hidden="true"><img src={`./img/ways/${w.id}.webp`} alt="" loading="lazy" style={{ objectPosition: w.focus }} /></span>
              <button className="way-row" onClick={() => pick(i)} aria-expanded={big} tabIndex={big ? -1 : 0} aria-hidden={big || undefined}>
                <b>{w.name}</b><span>{w.hint}</span><em><Icon name="plus" size={22} /></em>
              </button>
              <div className="way-card" inert={!big}>
                <p className="way-who"><span><Icon name={w.icon} size={24} /></span><b>{w.name}</b> {w.hint}</p>
                <div className="way-foot">
                  <p>{w.say}</p>
                  <button className="btn white way-act" onClick={() => { sfx.pop(3); w.run() }}>{w.act}</button>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
