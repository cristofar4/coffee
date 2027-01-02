import { useEffect, useRef, useState } from 'react'
import { cardPic, type Piece, type Size } from '../data/pieces'
import { naira } from '../lib/money'
import { flyToBag } from '../lib/motion'
import { wear } from '../lib/route'
import { shop } from '../lib/shop'
import { Icon } from './Icon'
import '../styles/card.css'

/** Cloth facts, and the small round arrow that orders. Press it, pick a size, done. */
export function OrderWell({ p }: { p: Piece }) {
  const [mode, setMode] = useState<'facts' | 'size' | 'done'>('facts')
  const go = useRef<HTMLButtonElement>(null); const first = useRef<HTMLButtonElement>(null); const timer = useRef(0)
  useEffect(() => { setMode('facts'); return () => window.clearTimeout(timer.current) }, [p.id])
  const order = (s: Size) => {
    shop.add(p.id, s); if (go.current) { flyToBag(go.current, p.dye); go.current.focus({ preventScroll: true }) }
    setMode('done'); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setMode('facts'), 1800)
  }
  const toggle = () => { if (mode === 'size') { setMode('facts'); return } window.clearTimeout(timer.current); setMode('size'); requestAnimationFrame(() => first.current?.focus({ preventScroll: true })) }
  return (
    <div className="well" data-mode={mode}>
      <div className="well__facts" inert={mode !== 'facts'}>
        <b>{p.cloth}</b><span>{p.gets}</span>
        <dl>
          <div><dt>Weight</dt><dd className="num">{p.gsm}g</dd></div>
          <div><dt>Sizes</dt><dd>{p.sizes[0]} to {p.sizes[p.sizes.length - 1]}</dd></div>
          <div><dt>Ready in</dt><dd className="num">{p.days} days</dd></div>
        </dl>
      </div>
      <div className="well__sizes" role="group" aria-label={`Size for ${p.name}`} inert={mode !== 'size'} onKeyDown={(e) => { if (e.key === 'Escape') { setMode('facts'); go.current?.focus() } }}>
        <span>Pick your size</span>
        <div>{p.sizes.map((s, i) => <button key={s} ref={i ? undefined : first} type="button" data-size={s} onClick={() => order(s)}>{s}</button>)}</div>
      </div>
      <p className="well__done" aria-live="polite">{mode === 'done' ? <><Icon name="check" size={22} />In your bag</> : null}</p>
      <button ref={go} type="button" className="well__go" aria-expanded={mode === 'size'} aria-label={mode === 'size' ? 'Close sizes' : `Order ${p.name}`} onClick={toggle}>
        <Icon name="nav" size={26} /><Icon name="x" size={24} w={2.4} />
      </button>
    </div>
  )
}

/** The order card: picture, name, label and price on top; facts and the order arrow pressed into the cloth below. */
export function PieceCard({ p, eager = false }: { p: Piece; eager?: boolean }) {
  return (
    <article className="pc" data-piece={p.id}>
      <a className="pc__photo" href={wear(p.id)} style={{ background: p.ground }} aria-label={`${p.name}, ${naira(p.price)}. Look closer`} draggable={false}>
        <img src={cardPic(p)} alt="" width={640} height={800} loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false} />
        <span className="pc__cap"><b>{p.name}</b><i>Èlú</i></span>
        <span className="pc__price num">{naira(p.price)}</span>
      </a>
      <OrderWell p={p} />
    </article>
  )
}
