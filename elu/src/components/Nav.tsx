import { useEffect, useRef, useState } from 'react'
import { countOf, shop, useShop } from '../lib/shop'
import { useRoute } from '../lib/route'
import { Icon } from './Icon'
import { Logo } from './Logo'
import { Toggle } from './Toggle'
import '../styles/nav.css'

export const LINKS = [
  { href: '#shop', name: 'Shop', note: 'Everything we make' },
  { href: '#fitting', name: 'Fitting room', note: 'Tap an outfit, see it worn' },
  { href: '#make', name: 'Make yours', note: 'Dye and print a hoodie' },
  { href: '#talk', name: 'Comments', note: 'What people are saying' },
  { href: '#find', name: 'Search', note: 'Type what you want to wear' },
]
export function BagButton({ className = '' }: { className?: string }) {
  const n = useShop((s) => countOf(s.lines))
  return (
    <button type="button" data-bag className={`bagbtn ${className}`} onClick={() => shop.open(true)} aria-label={`Bag, ${n} ${n === 1 ? 'piece' : 'pieces'}`}>
      <span>Bag</span><i className="num"><Icon name="bag" size={19} /><b key={n} hidden={!n}>{n}</b></i>
    </button>
  )
}
/** The compact bar. On the home page the hero carries its own, so this one waits until you scroll. */
export function Nav({ onMenu }: { onMenu: () => void }) {
  const home = useRoute().page === 'home'; const [down, setDown] = useState(false)
  useEffect(() => { const f = () => setDown(window.scrollY > 120); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f) }, [])
  const show = !home || down
  return (
    <header className="nav" data-show={show} data-flat={!home && !down} inert={!show}>
      <a href="#top" className="nav__logo"><Logo size={26} /><span className="sr">Home</span></a>
      <nav aria-label="Main">{LINKS.slice(0, 4).map((l) => <a key={l.href} href={l.href}>{l.name}</a>)}</nav>
      <div className="nav__end"><Toggle size={44} /><BagButton /><button type="button" className="nav__menu" aria-label="Menu" onClick={onMenu}><Icon name="grid" size={20} /></button></div>
    </header>
  )
}
export function Menu({ open, close }: { open: boolean; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = ref.current!; if (open && !d.open) { d.showModal(); document.documentElement.classList.add('locked') } if (!open && d.open) { d.close(); document.documentElement.classList.remove('locked') } }, [open])
  return (
    <dialog ref={ref} className="menu" aria-label="Menu" onClose={close} onCancel={close}>
      <div className="menu__in">
        <header><Logo size={32} /><button type="button" className="round" aria-label="Close menu" onClick={close}><Icon name="x" /></button></header>
        <ul>{LINKS.map((l, i) => <li key={l.href} style={{ '--i': i } as React.CSSProperties}><a href={l.href} onClick={close}><b>{l.name}</b><span>{l.note}</span></a></li>)}</ul>
        <footer><div><Toggle size={64} /><p className="small">Drag it slowly. The whole shop goes through dusk.</p></div><BagButton /></footer>
      </div>
    </dialog>
  )
}
