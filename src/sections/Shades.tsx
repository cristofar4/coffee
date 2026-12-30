/** A table of eight coffees you can spin. The lens magnifies whichever cup passes under it. */
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { SHADES, item } from '../data/drinks'
import { blend, gsap, light, reduced, useMedia } from '../lib/motion'
import { img } from '../lib/img'
import { look } from '../lib/look'
import { naira } from '../lib/money'
import { sfx } from '../lib/sound'
import { Add } from '../components/Add'
import { Icon } from '../components/Icon'
import '../styles/shades.css'

export function Shades() {
  const wide = useMedia('(min-width: 860px)')
  const spot = wide ? 90 : 180 // where the lens sits on the table
  const [i, setI] = useState(5)
  const [copied, setCopied] = useState(false)
  const root = useRef<HTMLElement>(null)
  const dial = useRef<HTMLDivElement>(null)
  const rot = useRef({ a: spot - SHADES[5].at })
  const sh = SHADES[i]!
  const it = item(sh.drink)

  const paint = useCallback(() => { root.current?.style.setProperty('--turn', `${rot.current.a}deg`) }, [])
  /** Turn the short way round until cup n is under the lens. */
  const turn = useCallback((n: number, quick = false) => {
    const goal = spot - SHADES[n]!.at
    const a = rot.current.a + ((((goal - rot.current.a) % 360) + 540) % 360) - 180
    gsap.to(rot.current, { a, duration: quick || reduced() ? 0 : 1.15, ease: 'elastic.out(0.8, 0.75)', onUpdate: paint, overwrite: true })
    setI(n)
    setCopied(false)
  }, [spot, paint])
  useEffect(() => { turn(i, true) /* the lens moves between phone and desktop */ }, [spot]) // eslint-disable-line react-hooks/exhaustive-deps

  const nearest = useCallback((a: number) => {
    let best = 0, gap = 999
    SHADES.forEach((s, k) => {
      const d = Math.abs(((s.at + a - spot) % 360 + 540) % 360 - 180)
      if (d < gap) { gap = d; best = k }
    })
    return best
  }, [spot])

  const grab = (e: React.PointerEvent) => {
    const b = dial.current!.getBoundingClientRect()
    const c = { x: b.left + b.width / 2, y: b.top + b.height / 2 }
    const deg = (p: { clientX: number; clientY: number }) => (Math.atan2(p.clientY - c.y, p.clientX - c.x) * 180) / Math.PI
    let last = deg(e), v = 0, moved = 0, under = nearest(rot.current.a)
    const t0 = { x: e.clientX, y: e.clientY }
    gsap.killTweensOf(rot.current)
    dial.current!.setPointerCapture(e.pointerId)
    const move = (m: PointerEvent) => {
      const now = deg(m)
      const d = ((now - last + 540) % 360) - 180
      last = now
      v = v * 0.7 + d * 0.3
      moved += Math.abs(d)
      rot.current.a += d
      paint()
      const n = nearest(rot.current.a)
      if (n !== under) { under = n; sfx.cord(7 - n); setI(n) }
    }
    const up = () => {
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
      removeEventListener('pointercancel', up)
      if (moved < 4) {
        // A tap: bring that cup to the lens.
        const tap = (Math.atan2(t0.x - c.x, -(t0.y - c.y)) * 180) / Math.PI
        let best = 0, gap = 999
        SHADES.forEach((s, k) => { const d = Math.abs(((s.at + rot.current.a - tap) % 360 + 540) % 360 - 180); if (d < gap) { gap = d; best = k } })
        turn(best)
        sfx.cord(7 - best)
        return
      }
      turn(nearest(rot.current.a + v * 9))
    }
    addEventListener('pointermove', move)
    addEventListener('pointerup', up)
    addEventListener('pointercancel', up)
  }

  const copy = async () => {
    try { await navigator.clipboard.writeText(sh.hex); setCopied(true); sfx.pop(4) } catch { setCopied(false) }
  }
  const pick = (n: number) => { turn(n); sfx.cord(7 - n) }

  return (
    <section className="shades panel clip" id="shades" ref={root} aria-labelledby="shades-t" style={{ '--shade': sh.hex, '--soft-shade': blend(sh.hex, '#e4ecee', 0.72) } as CSSProperties}>
      <div className="shades-top">
        <h2 id="shades-t">How dark do you take it?</h2>
        <p>Spin the table. Eight cups, from almost milk to NEPA black.</p>
      </div>

      <div className="table" ref={dial} onPointerDown={grab} role="slider" tabIndex={0} aria-label="Coffee shade" aria-valuemin={1} aria-valuemax={8} aria-valuenow={i + 1} aria-valuetext={`${sh.name}: ${sh.say}`}
        onKeyDown={(e) => {
          const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]
          if (d) { e.preventDefault(); pick((i + d + 8) % 8) }
        }}>
        <img src={img('scene/table')} alt="Eight mugs of coffee on a round wooden table, each one darker than the last" draggable={false} loading="lazy" />
        <div className="lens" aria-hidden="true"><div className="lens-in"><img src={img('scene/table')} alt="" draggable={false} loading="lazy" /></div></div>
      </div>

      <div className="shade-cards">
        <span className="shade-back" aria-hidden="true" />
        <span className="shade-disc" aria-hidden="true" />
        <article className="shade-main" key={it.id}>
          <img src={look({ id: it.id }).src} alt="" data-cut={it.cutout || undefined} />
          <div className="shade-text" aria-live="polite">
            <h3>{sh.name}</h3>
            <p>{sh.say}</p>
          </div>
        </article>
        <span className="shade-pill"><i /> {it.name} <span className="num">{naira(it.price)}</span></span>
        <div className="shade-add"><Add line={{ id: it.id, size: 'm' }} name={it.name} from={() => root.current?.querySelector('.shade-main img')} /></div>
        <div className="shade-chip">
          <span className="shade-eye"><i style={{ backgroundImage: `url(${img('scene/table')})` }} /></span>
          <span className="shade-dots">{[-1, 0, 1, 2].map((d) => <i key={d} style={{ background: SHADES[(i + d + 8) % 8]!.hex }} />)}</span>
          <button onClick={copy} aria-label={`Copy colour ${sh.hex}`}>{copied ? <><Icon name="check" size={16} /> Copied</> : 'Copy'}</button>
        </div>
      </div>

      <ol className="chart" aria-label="Paint chart">
        {SHADES.map((s, n) => (
          <li key={s.name} data-on={n === i || undefined}>
            <button onClick={() => pick(n)} aria-pressed={n === i} style={{ background: s.hex, color: light(s.hex) > 0.45 ? '#1e1310' : '#f5f6f4' }}><b>{s.name}</b><span>{s.hex}</span></button>
            {[0.42, 0.74].map((k) => { const c = blend(s.hex, '#f4f6f6', k); return <span key={k} style={{ background: c, color: light(c) > 0.45 ? '#1e1310b0' : '#f5f6f4' }}>{c.toUpperCase()}</span> })}
          </li>
        ))}
      </ol>
    </section>
  )
}
