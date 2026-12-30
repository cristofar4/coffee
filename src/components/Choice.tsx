/** Radio buttons with a face: photo tiles, and chips in a row you can push along. */
import { useEffect, useRef, type CSSProperties } from 'react'
import { sfx } from '../lib/sound'
import '../styles/choice.css'

export interface Option { id: string; name: string; hint?: string; pic?: string }
interface Props { legend: string; name: string; options: Option[]; value: string; onChange: (id: string) => void }

export const Tiles = ({ legend, name, options, value, onChange }: Props) => (
  <fieldset className="tiles" style={{ '--n': options.length } as CSSProperties}>
    <legend>{legend}</legend>
    {options.map((o) => (
      <label key={o.id}>
        <input type="radio" name={name} value={o.id} checked={value === o.id} onChange={() => { onChange(o.id); sfx.pop(2) }} />
        <span><img src={o.pic} alt="" loading="lazy" /><b>{o.name}</b>{o.hint && <small>{o.hint}</small>}</span>
      </label>
    ))}
  </fieldset>
)

export function Chips({ legend, name, options, value, onChange }: Props) {
  const row = useRef<HTMLDivElement>(null)
  // Keep the chosen one in sight without moving the page.
  useEffect(() => {
    const el = row.current, on = el?.querySelector<HTMLElement>('label:has(:checked)')
    if (!el || !on) return
    const left = on.offsetLeft - el.offsetLeft
    if (left < el.scrollLeft || left + on.offsetWidth > el.scrollLeft + el.clientWidth) el.scrollTo({ left: left - 26, behavior: 'smooth' })
  }, [value])
  return (
    <fieldset className="chips">
      <legend>{legend}</legend>
      <div ref={row}>
        {options.map((o) => (
          <label key={o.id}>
            <input type="radio" name={name} value={o.id} checked={value === o.id} onChange={() => { onChange(o.id); sfx.tick() }} />
            <span><b>{o.name}</b>{o.hint && <small>{o.hint}</small>}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
