import { useEffect, useRef } from 'react'
import { img, mustPiece } from '../data/pieces'
import { naira } from '../lib/money'
import { go, wear } from '../lib/route'
import { FREE_FROM, countOf, goodsTotal, layersOf, linePrice, shop, useShop } from '../lib/shop'
import { Icon } from './Icon'
import { Stack } from './Stack'
import '../styles/bag.css'

export function Bag() {
  const open = useShop((s) => s.open); const lines = useShop((s) => s.lines)
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    if (open && !d.open) { d.showModal(); document.documentElement.classList.add('locked') }
    if (!open && d.open) { d.close(); document.documentElement.classList.remove('locked') }
  }, [open])
  const goods = goodsTotal(lines); const n = countOf(lines); const left = Math.max(0, FREE_FROM - goods)
  const leave = (hash: string) => { shop.open(false); go(hash) }
  return (
    <dialog ref={ref} className="bag" aria-labelledby="bag-title" onClose={() => shop.open(false)} onCancel={() => shop.open(false)} onClick={(e) => { if (e.target === ref.current) shop.open(false) }}>
      <div className="bag__in">
        <header><h2 id="bag-title" className="h-m">{n ? `You are carrying ${n}` : 'Your hand is empty'}</h2><button type="button" className="round bag__x" aria-label="Close bag" onClick={() => shop.open(false)}><Icon name="x" /></button></header>
        <div className="bag__stage">{open && <Stack dyes={layersOf(lines)} />}</div>
        {n ? (
          <>
            <ul className="bag__lines">
              {lines.map((l) => { const p = mustPiece(l.id); return (
                <li key={l.key}>
                  <a href={wear(p.id)} onClick={() => shop.open(false)} className="bag__pic" aria-label={`${p.name}, look closer`} style={{ background: l.custom?.dye ?? p.ground }}><img src={img(`card/${p.pics[0]}`)} alt="" width={64} height={80} /></a>
                  <div className="bag__what"><b>{p.name}</b><span>Size {l.size}{l.custom ? `, ${l.custom.dyeName.toLowerCase()} dye${l.custom.words ? `, “${l.custom.words}”` : ''}` : ''}</span>
                    <div className="qty" role="group" aria-label={`How many of ${p.name}`}>
                      <button type="button" aria-label="One less" onClick={() => shop.qty(l.key, l.qty - 1)}><Icon name="minus" size={16} w={2.4} /></button><span className="num">{l.qty}</span><button type="button" aria-label="One more" onClick={() => shop.qty(l.key, l.qty + 1)}><Icon name="plus" size={16} w={2.4} /></button>
                    </div>
                  </div>
                  <span className="num bag__sum">{naira(linePrice(l))}</span>
                </li>) })}
            </ul>
            <footer>
              <p className="bag__free">{left ? <>Add <b className="num">{naira(left)}</b> more and delivery is free</> : <b>Delivery is free on this order</b>}<i style={{ '--w': Math.min(1, goods / FREE_FROM) } as React.CSSProperties} /></p>
              <button type="button" className="btn btn--stitch bag__pay" onClick={() => leave('#checkout')}><span>Check out</span><span className="num">{naira(goods)}</span><span className="disc"><Icon name="ne" size={20} w={2.2} /></span></button>
            </footer>
          </>
        ) : (
          <div className="bag__none"><p>Everything you order is folded and laid here, one piece on top of the other.</p><button type="button" className="btn" onClick={() => leave('#shop')}>See all clothes<span className="disc"><Icon name="ne" size={20} w={2.2} /></span></button></div>
        )}
      </div>
    </dialog>
  )
}
