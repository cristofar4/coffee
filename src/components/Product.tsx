/** Everything about one drink: sizes, what is in it, whose name goes on the cup. */
import { useEffect, useRef, useState } from 'react'
import { SIZES, isItem, item, type SizeId } from '../data/drinks'
import { naira } from '../lib/money'
import { unitPrice } from '../lib/order'
import { img } from '../lib/img'
import { pour } from '../lib/cup'
import { backdrop, look } from '../lib/look'
import { sfx } from '../lib/sound'
import { set, useStore } from '../lib/store'
import { Icon } from './Icon'
import { Stepper } from './Stepper'
import '../styles/product.css'

export function Product() {
  const id = useStore((s) => s.product)
  return id && isItem(id) ? <Sheet key={id} id={id} /> : null
}

function Sheet({ id }: { id: string }) {
  const m = item(id)
  const ref = useRef<HTMLDialogElement>(null)
  const pic = useRef<HTMLImageElement>(null)
  const [size, setSize] = useState<SizeId>('m')
  const [qty, setQty] = useState(1)
  const [label, setLabel] = useState('')
  const drink = m.kind !== 'bite'
  const line = { id, ...(drink ? { size } : {}), ...(label.trim() ? { label: label.trim() } : {}) }

  useEffect(() => {
    const d = ref.current!
    if (!d.open) d.showModal()
  }, [])
  const close = () => ref.current?.close()

  return (
    <dialog className="sheet" ref={ref} aria-labelledby="sheet-t" onClose={() => set({ product: null })} onClick={(e) => e.target === e.currentTarget && close()} data-lenis-prevent>
      <div className="sheet-in" style={backdrop(m)}>
        <div className="sheet-pic" data-cut={m.cutout || undefined}>
          <img ref={pic} src={img(m.img)} alt="" style={{ objectPosition: m.focus }} data-size={drink ? size : 'm'} />
          {m.cutout && label.trim() && <span className="sheet-label">{label.trim()}</span>}
        </div>
        <button className="sheet-x" onClick={close} aria-label="Close"><Icon name="close" /></button>
        <div className="sheet-body">
          <h2 id="sheet-t">{m.name}</h2>
          <p>{m.note}</p>
          <dl className="sheet-facts">
            <div><dt>Made of</dt><dd>{m.parts.join(', ')}</dd></div>
            <div><dt>Contains</dt><dd>{m.contains.length ? m.contains.join(', ') : 'No common allergens'}</dd></div>
            <div><dt>Colour</dt><dd><i style={{ background: m.color }} /> {m.shade}</dd></div>
          </dl>
          {drink && (
            <fieldset className="sizes">
              <legend>Size</legend>
              {SIZES.map((s, i) => (
                <label key={s.id}>
                  <input type="radio" name="size" value={s.id} checked={size === s.id} onChange={() => { setSize(s.id); sfx.cord(4 - i * 2) }} />
                  <span><svg viewBox="0 0 40 48" style={{ width: 24 + i * 7 }} aria-hidden="true"><path d="M5 4h30l-3.500 38a4 4 0 0 1-4 3.600H12.500a4 4 0 0 1-4-3.600Z" /></svg><b>{s.name}</b><small className="num">{s.ml} ml{s.add ? `, ${s.add > 0 ? '+' : '−'}${naira(Math.abs(s.add))}` : ''}</small></span>
                </label>
              ))}
            </fieldset>
          )}
          {drink && <label className="field">Name on the cup, if you like<input value={label} maxLength={14} placeholder="Tolu" onChange={(e) => setLabel(e.target.value)} autoComplete="off" /></label>}
          <div className="sheet-foot">
            <Stepper value={qty} min={1} label={m.name} onChange={(n) => { setQty(n); sfx.pop(n) }} />
            <button className="btn" onClick={() => { const from = pic.current; close(); pour(line, look({ id }), from, qty) }}>Add <span className="num">{naira(unitPrice(line) * qty)}</span></button>
          </div>
        </div>
      </div>
    </dialog>
  )
}
