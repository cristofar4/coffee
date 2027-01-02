import { CATS } from '../data/pieces'
import { LINKS } from './Nav'
import { Logo } from './Logo'
import { Toggle } from './Toggle'
import '../styles/footer.css'

const CARE = [
  { say: 'Wash at 30, inside out', d: 'M4 12c2.500-2.600 5.500-2.600 8 0s5.500 2.600 8 0 5.500-2.600 8 0 5.500 2.600 8 0M4 8l4 24h24l4-24', t: '30' },
  { say: 'No bleach', d: 'M20 7 35 33H5L20 7ZM9 9l22 24M31 9 9 33' },
  { say: 'Dry in the shade', d: 'M6 7h28v26H6zM20 7v26M11 12 15 8M10.500 18 20 8.500' },
  { say: 'Iron while damp', d: 'M5 30h30l-3-13H15c-6 0-9.500 5-10 13ZM14 17c1-4 3-6 7-6h8M17 24h.1M23 24h.1' },
]
/** The care label, sewn into the hem of the page. */
export function Footer() {
  return (
    <footer className="foot">
      <div className="foot__hem" aria-hidden="true"><i /><i /></div>
      <div className="wrap foot__in">
        <div className="tagl">
          <span className="tagl__pin" aria-hidden="true" /><span className="tagl__pin" aria-hidden="true" />
          <a href="#top" aria-label="Èlú, back to the top"><Logo size={74} /></a>
          <p>Cut, dyed and sewn in Lagos</p>
          <ul>{CARE.map((c) => <li key={c.say}><svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><path d={c.d} fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" />{c.t && <text x="20" y="27" textAnchor="middle" fontSize="11.500" fontWeight="700" fill="currentColor">{c.t}</text>}</svg><span>{c.say}</span></li>)}</ul>
          <p className="tagl__x">Size: yours</p>
        </div>
        <nav aria-label="Footer">
          <div><h2>Go to</h2><ul>{LINKS.map((l) => <li key={l.href}><a href={l.href}>{l.name}</a></li>)}</ul></div>
          <div><h2>Clothes</h2><ul>{CATS.map((c) => <li key={c.id}><a href={`#shop-${c.id}`}>{c.short}</a></li>)}</ul></div>
        </nav>
        <div className="foot__night"><Toggle size={84} /><p>Last one out,<br />turn off the sun.</p></div>
      </div>
      <p className="wrap foot__fine"><span>Èlú is a concept store. Orders are practice orders: nobody is charged and nothing is sent.</span><span>Photographs from Unsplash</span></p>
    </footer>
  )
}
