import { useEffect, useRef, useState } from 'react'
import { SIZES, type Piece, type Size } from '../data/pieces'
import { ends, measures, middle, sizeFor } from '../lib/sizes'
import '../styles/tape.css'

const GAP = 15
/** A tailor's tape instead of a size chart. Pull it to your measurement and the size picks itself, or press a letter and the tape runs there. */
export function Tape({ p, size, pick }: { p: Piece; size: Size; pick: (s: Size) => void }) {
  const { name, by } = measures(p); const { min, max } = ends(p); const [cm, setCm] = useState(() => middle(by[size])); const fit = sizeFor(p, cm); const drag = useRef<{ x: number; cm: number } | null>(null); const [held, setHeld] = useState(false)
  useEffect(() => { setCm(middle(measures(p).by[size])) // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.id])
  const to = (v: number) => { const n = Math.max(min, Math.min(max - 1, Math.round(v))); setCm(n); const f = sizeFor(p, n); if (f.cut && f.size !== size) pick(f.size) }
  return (
    <div className="tape" data-held={held}>
      <div className="tape__sizes" role="radiogroup" aria-label="Size">{SIZES.map((s) => { const has = p.sizes.includes(s); return <button key={s} type="button" role="radio" aria-checked={size === s && fit.cut} disabled={!has} aria-label={has ? s : `${s}, not cut in this size`} data-size={s} onClick={() => { pick(s); setCm(middle(by[s])) }}>{s}</button> })}</div>
      <div className="tape__win"
        onPointerDown={(e) => { drag.current = { x: e.clientX, cm }; setHeld(true); e.currentTarget.setPointerCapture(e.pointerId) }} onPointerMove={(e) => { const d = drag.current; if (d) to(d.cm - (e.clientX - d.x) / GAP) }} onPointerUp={() => { drag.current = null; setHeld(false) }} onPointerCancel={() => { drag.current = null; setHeld(false) }}>
        <svg className="tape__strip" style={{ '--x': `${-(cm - min) * GAP}px` } as React.CSSProperties} width={(max - min) * GAP + 800} height="74" viewBox={`-400 0 ${(max - min) * GAP + 800} 74`} aria-hidden="true">
          <rect x="-400" width={(max - min) * GAP + 800} height="74" className="tape__ground" />
          {Array.from({ length: max - min + 51 }, (_, i) => { const v = min - 25 + i; return <g key={v} transform={`translate(${(v - min) * GAP} 0)`}><path d={`M0 0V${v % 5 ? 13 : v % 10 ? 21 : 28}M0 74V${v % 5 ? 66 : 61}`} />{v % 5 === 0 && <text y="46">{v}</text>}</g> })}
          {SIZES.map((s) => { const [a, b] = by[s]; return p.sizes.includes(s) ? <path key={s} className="tape__zone" d={`M${(a - min) * GAP + 3} 70H${(b - min) * GAP - 3}`} data-on={s === fit.size} /> : null })}
        </svg>
        <i className="tape__pin" aria-hidden="true" />
        <input type="range" min={min} max={max - 1} value={cm} aria-label={`Your ${name} in centimetres`} aria-valuetext={`${cm} centimetres, size ${fit.size}`} onChange={(e) => to(+e.target.value)} />
      </div>
      <p aria-live="polite">{fit.cut ? <>A {name} of <b className="num">{cm} cm</b> is a <b>{fit.size}</b>. Pull the tape to yours.</> : <>A {name} of <b className="num">{cm} cm</b> needs {fit.size}, and we do not cut this one in {fit.size} yet.</>}</p>
    </div>
  )
}
