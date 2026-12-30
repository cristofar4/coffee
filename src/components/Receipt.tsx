/** A till receipt. The barista has already written the name on it. */
import type { ReactNode } from 'react'
import { count, unitPrice, type Line, type Way } from '../lib/order'
import { look } from '../lib/look'
import { naira } from '../lib/money'
import { Wordmark } from './Brand'
import '../styles/receipt.css'

interface Props { lines: Line[]; way: Way; sub: number; delivery: number; total: number; free: boolean; place?: string; who: string; facts?: [string, ReactNode][]; code?: string; children?: ReactNode }

export function Receipt({ lines, way, sub, delivery, total, free, place, who, facts, code, children }: Props) {
  return (
    <div className="receipt">
      <div className="receipt-in">
        <div className="receipt-top"><Wordmark /><span className="receipt-who">{who.trim().split(/\s+/)[0]}</span></div>
        <ul className="receipt-lines" data-lenis-prevent>
          {lines.map((l) => {
            const v = look(l)
            return (
              <li key={l.key}>
                <span className="receipt-pic" style={{ background: v.tint }} data-cut={v.cutout || undefined}><img src={v.src} alt="" /></span>
                <p><b>{l.qty > 1 && <span className="num">{l.qty} × </span>}{v.title}</b>{v.detail && <small>{v.detail}</small>}</p>
                <span className="num">{naira(unitPrice(l) * l.qty)}</span>
              </li>
            )
          })}
        </ul>
        <dl className="receipt-sums">
          <dt>{count(lines)} {count(lines) === 1 ? 'thing' : 'things'}</dt><dd className="num">{naira(sub)}</dd>
          {way === 'delivery' && <><dt>Delivery{place ? ` to ${place}` : ''}</dt><dd className="num">{free ? 'Free' : place ? naira(delivery) : 'Pick an area'}</dd></>}
          <dt className="receipt-total">Total</dt><dd className="receipt-total num" key={total}>{naira(total)}</dd>
        </dl>
        {facts && <dl className="receipt-facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
        {children}
        {code && <p className="receipt-code"><Bubbles code={code} />{code}</p>}
      </div>
    </div>
  )
}

/** A bar code for a bubble shop: every order number makes its own row of them. */
function Bubbles({ code }: { code: string }) {
  let h = 7
  let x = 0
  const dots = Array.from({ length: 21 }, (_, i) => {
    h = (h * 31 + code.charCodeAt(i % code.length) * (i + 3)) % 997
    const r = 2.5 + (h % 5) * 1.6
    x += r + 1.6
    const c = { x, r }
    x += r
    return c
  })
  return <svg viewBox={`0 0 ${x + 2} 20`} aria-hidden="true">{dots.map((d, i) => <circle key={i} cx={d.x} cy={18 - d.r} r={d.r} />)}</svg>
}
