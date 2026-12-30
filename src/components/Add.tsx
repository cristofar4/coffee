/** One drop that says Add. Once a drink is in the cup it pulls apart into minus and plus. */
import { useRef } from 'react'
import type { Line } from '../lib/order'
import { lineKey } from '../lib/order'
import { cup, useStore } from '../lib/store'
import { pour } from '../lib/cup'
import { look } from '../lib/look'
import { sfx } from '../lib/sound'
import { Icon } from './Icon'
import '../styles/add.css'

export function Add({ line, name, from }: { line: Omit<Line, 'key' | 'qty'>; name: string; from?: () => Element | null | undefined }) {
  const key = lineKey(line)
  const qty = useStore((s) => s.lines.find((l) => l.key === key)?.qty ?? 0)
  const root = useRef<HTMLSpanElement>(null)
  const add = () => pour(line, look(line), from?.() ?? root.current)
  return (
    <span className="add" data-on={qty > 0 || undefined} ref={root} onClick={(e) => e.stopPropagation()}>
      <span className="add-goo" aria-hidden="true"><i /><i /><i /></span>
      {qty ? (
        <span className="add-split" role="group" aria-label={name}>
          <button onClick={() => { cup.qty(key, qty - 1); sfx.remove() }} aria-label={`One less ${name}`}><Icon name="minus" size={17} /></button>
          <b className="num">{qty}</b>
          <button onClick={add} aria-label={`One more ${name}`}><Icon name="plus" size={17} /></button>
        </span>
      ) : (
        <button className="add-one" onClick={add} aria-label={`Add ${name} to your cup`}>Add</button>
      )}
    </span>
  )
}
