import { useRef } from 'react'
import { Icon } from '../components/Icon'
import { PieceCard } from '../components/PieceCard'
import { mustPiece } from '../data/pieces'
import '../styles/rail.css'

const NEW = ['patch-set', 'harbour', 'mango-sweat', 'ink-dress', 'straight-jean', 'lagoon', 'court-set', 'sun-set', 'railway-set', 'royal', 'stripe-shirt'].map(mustPiece)
export function Rail() {
  const ref = useRef<HTMLUListElement>(null)
  const slide = (d: number) => { const el = ref.current!; const w = (el.firstElementChild as HTMLElement).offsetWidth + 30; el.scrollBy({ left: d * w, behavior: 'smooth' }) }
  return (
    <section className="sec rail" id="new" aria-labelledby="new-h">
      <div className="wrap sec-head">
        <h2 id="new-h" className="h-l">New on the rail</h2>
        <div className="rail__end"><p className="lead">The round arrow orders. Press it, pick a size, and it lands in your bag.</p><div className="rail__btns"><button type="button" className="round" aria-label="Back" onClick={() => slide(-1)}><Icon name="left" /></button><button type="button" className="round" aria-label="More" onClick={() => slide(1)}><Icon name="right" /></button></div></div>
      </div>
      <ul ref={ref} className="rail__row">{NEW.map((p, i) => <li key={p.id}><PieceCard p={p} eager={i < 2} /></li>)}</ul>
    </section>
  )
}
