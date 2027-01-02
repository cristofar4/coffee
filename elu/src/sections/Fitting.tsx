import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Icon } from '../components/Icon'
import { OrderWell } from '../components/PieceCard'
import { LOOKS, RACKS, type Look, type Rack } from '../data/looks'
import { cardPic, img, mustPiece } from '../data/pieces'
import { Mirror, load } from '../lib/dress'
import { naira } from '../lib/money'
import { gsap, still, useNear } from '../lib/motion'
import { tryOn } from '../lib/seek'
import '../styles/fitting.css'

type Rail = 'all' | Rack
const RAILS: { id: Rail; name: string }[] = [{ id: 'all', name: 'All' }, ...RACKS]
const hanging = (r: Rail) => (r === 'all' ? LOOKS : LOOKS.filter((l) => l.rack === r))
const src = (pic: string) => img(`look/${pic}`)
/** black cloth would throw a grey cloud on the wall, so it borrows the colour of its card */
const dark = (hex: string) => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 < 72 }
const mod = (i: number, n: number) => ((i % n) + n) % n
/** the short way round from a to b on a wheel of n cards */
const way = (a: number, b: number, n: number) => { const d = mod(b - a, n); return d > n / 2 ? d - n : d }

export function Fitting() {
  const [root, near] = useNear<HTMLElement>('40%')
  // a piece page can send somebody here to see that one piece worn
  const asked = useRef(LOOKS.findIndex((l) => l.piece === tryOn.peek())); const first = Math.max(0, asked.current)
  const [rail, setRail] = useState<Rail>('all'); const list = useMemo(() => hanging(rail), [rail])
  const [at, setAt] = useState(first); const [mid, setMid] = useState(first); const [pose, setPose] = useState(0); const [busy, setBusy] = useState(false)
  const cv = useRef<HTMLCanvasElement>(null); const mirror = useRef<Mirror | null>(null); const wheel = useRef<HTMLDivElement>(null); const stage = useRef<HTMLDivElement>(null)
  const spin = useRef({ pos: first, gap: 105 }); const touched = useRef(asked.current >= 0); const now = useRef(first); const rack = useRef(list); const hung = useRef(new Set<string>())
  const look = list[at]!; const p = mustPiece(look.piece)
  useEffect(() => tryOn.clear(), [])

  /* Side by side, the cards sit on a big wheel whose middle is off the page. On a phone they hang in a ring around the feet of the person. */
  const css = (name: string) => getComputedStyle(wheel.current!).getPropertyValue(name).trim(); const flat = () => css('--flat') === '1'
  const place = useCallback(() => {
    const el = wheel.current; if (!el) return
    const ring = flat(); const R = parseFloat(css('--R')) || 360; const n = rack.current.length; const w = (el.firstElementChild as HTMLElement).offsetWidth
    const rx = (w + 14) / Math.sin(0.45); spin.current.gap = ring ? w + 14 : 105
    for (const [i, c] of [...el.children].entries()) {
      const d = way(spin.current.pos, i, n); const far = Math.abs(d); const a = d * (ring ? 0.45 : 0.5); const e = c as HTMLElement
      e.style.transform = ring
        ? `translate(-50%,0) translate(${(rx * Math.sin(a)).toFixed(1)}px,${(-0.74 * rx * (1 - Math.cos(a))).toFixed(1)}px) rotate(${(-d * 7).toFixed(2)}deg) scale(${(1 - 0.06 * Math.min(1, far)).toFixed(3)})`
        : `translate(0,-50%) translate(${(R * (1 - Math.cos(a))).toFixed(1)}px,${(R * Math.sin(a)).toFixed(1)}px) rotate(${(-d * 6).toFixed(2)}deg)`
      e.classList.toggle('up', !ring && d < -0.5); e.style.zIndex = String(20 - Math.round(far * 2)); e.style.opacity = Math.max(0, Math.min(1, 3.4 - far)).toFixed(3); e.style.visibility = far > 3.3 ? 'hidden' : 'visible'
    }
    setMid(mod(Math.round(spin.current.pos), n))
  }, [])
  useLayoutEffect(() => { rack.current = list; place() }, [list, place])
  useEffect(() => { const ro = new ResizeObserver(() => { place(); mirror.current?.size() }); ro.observe(wheel.current!); ro.observe(stage.current!); return () => ro.disconnect() }, [place])

  useEffect(() => { if (!near) return; const m = new Mirror(cv.current!); mirror.current = m; m.size(); const l = rack.current[now.current]!; void m.wear(src(l.pics[0]!), mustPiece(l.piece).dye, false); return () => m.stop() }, [near])
  useEffect(() => { if (!near) return; for (const d of [1, -1, 2, -2]) void load(src(list[mod(at + d, list.length)]!.pics[0]!)).catch(() => undefined); const two = look.pics[1]; if (two) void load(src(two)).catch(() => undefined) }, [near, at, list, look])

  const put = useCallback((l: Look) => { setPose(0); setBusy(true); void mirror.current?.wear(src(l.pics[0]!), mustPiece(l.piece).dye, true).then((done) => { if (done) setBusy(false) }) }, [])
  const pick = useCallback((i: number, glide = true) => {
    const n = rack.current.length; const k = mod(i, n); const s = spin.current
    gsap.to(s, { pos: s.pos + way(s.pos, k, n), duration: still() ? 0 : glide ? 0.9 : 0.5, ease: 'power3.out', overwrite: true, onUpdate: place })
    if (k === now.current) return
    now.current = k; setAt(k); put(rack.current[k]!)
  }, [place, put])
  /** the person and the cards share one phone screen: bring all of it into view when something is tapped */
  const lookUp = () => { const c = cv.current!.getBoundingClientRect(); if (css('--one') !== '1' || (c.top > 72 && c.bottom < innerHeight)) return; window.scrollBy({ top: stage.current!.getBoundingClientRect().top - 78, behavior: still() ? 'auto' : 'smooth' }) }
  const open = (r: Rail) => {
    if (r === rail) return
    touched.current = true; const next = hanging(r); const here = LOOKS.indexOf(look)
    // stay in what you have on if it hangs there too, otherwise put on the nearest thing that does
    let to = next.indexOf(look); if (to < 0) to = next.reduce((best, l, i) => (Math.abs(way(here, LOOKS.indexOf(l), LOOKS.length)) < Math.abs(way(here, LOOKS.indexOf(next[best]!), LOOKS.length)) ? i : best), 0)
    gsap.killTweensOf(spin.current); spin.current.pos = to; now.current = to; rack.current = next; setRail(r); setAt(to); setMid(to); if (next[to] !== look) put(next[to]!); lookUp()
  }

  // the first time you see the room, one outfit changes by itself so you know what the cards do
  useEffect(() => {
    const el = cv.current; if (!el || still()) return
    const io = new IntersectionObserver((es) => { if (es[0]!.isIntersecting) { io.disconnect(); window.setTimeout(() => { if (!touched.current) pick(1) }, 1100) } }, { threshold: 0.6 })
    io.observe(el); return () => io.disconnect()
  }, [pick])

  const turn = () => { touched.current = true; const n = (pose + 1) % look.pics.length; setPose(n); void mirror.current?.wear(src(look.pics[n]!), p.dye, false) }
  const drag = useRef<{ a: number; pos: number; moved: boolean } | null>(null)
  const along = (e: React.PointerEvent) => (flat() ? e.clientX : e.clientY)
  const drop = () => { const d = drag.current; drag.current = null; if (d?.moved) pick(Math.round(spin.current.pos), false) }
  return (
    <section ref={root} className="fit" id="fitting" aria-labelledby="fit-h" style={{ '--glow': dark(p.dye) ? p.ground : p.dye, '--pool': dark(p.dye) ? `color-mix(in oklab, ${p.dye} 45%, ${p.ground})` : p.dye } as React.CSSProperties}>
      <div className="fit__in">
        <div className="fit__words">
          <span className="pill fit__tag">Fitting room</span>
          <h2 id="fit-h" className="h-xl">Infinite space<br /><em>to try it on</em></h2>
          <p className="lead">Kaftans, jeans and casual. Tap one and watch it go on, from the hem up.</p>
        </div>
        <div ref={stage} className="fit__stage" data-busy={busy}>
          <span className="fit__glow" /><span className="fit__pool"><i key={look.id} /><i key={`${look.id}b`} /></span>
          <canvas ref={cv} role="img" aria-label={`A model wearing the ${p.name}${look.worn ? `, ${look.worn}` : ''}`} />
          <div className="fit__tools">
            <div className="seg" role="group" aria-label="Which rail">{RAILS.map((r) => <button key={r.id} type="button" aria-pressed={rail === r.id} onClick={() => open(r.id)}>{r.name}</button>)}</div>
            {look.pics.length > 1 && <button type="button" className="fit__turn" onClick={turn}><Icon name="turn" size={19} />Move</button>}
          </div>
        </div>
        <div className="fit__buy">
          <div className="fit__name" aria-live="polite"><b key={p.id}>{p.name}</b><span className="num" key={`${p.id}n`}>{naira(p.price)}</span></div>
          <p className="fit__worn">{look.worn ? `Shown ${look.worn}` : 'Shown exactly as it comes'}</p>
          <div className="fit__well"><OrderWell p={p} /></div>
        </div>
        <div
          ref={wheel} className="fit__wheel" role="group" aria-label={`Outfits, ${list.length} to try`}
          onPointerDown={(e) => { if (e.pointerType === 'mouse' && e.button) return; drag.current = { a: along(e), pos: spin.current.pos, moved: false } }}
          onPointerMove={(e) => { const d = drag.current; if (!d) return; const by = along(e) - d.a; if (!d.moved && Math.abs(by) > 7) { d.moved = true; touched.current = true; e.currentTarget.setPointerCapture(e.pointerId); gsap.killTweensOf(spin.current) } if (d.moved) { spin.current.pos = d.pos - by / spin.current.gap; place() } }}
          onPointerUp={drop} onPointerCancel={drop}
          onKeyDown={(e) => { const s = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0; if (!s) return; e.preventDefault(); touched.current = true; pick(now.current + s); (wheel.current!.children[now.current] as HTMLElement).focus({ preventScroll: true }) }}
        >
          {list.map((l, i) => {
            const q = mustPiece(l.piece); if (near && Math.abs(way(mid, i, list.length)) <= 4) hung.current.add(l.id)
            return (
              <button key={`${rail}${l.id}`} type="button" className="oc" aria-pressed={i === at} tabIndex={i === at ? 0 : -1} aria-label={`Wear the ${q.name}`} style={{ background: q.ground }} onClick={(e) => { if (e.detail && drag.current?.moved) return; touched.current = true; pick(i); lookUp() }}>
                {hung.current.has(l.id) && <img src={cardPic(q)} alt="" width={640} height={800} draggable={false} />}<span>{q.name}<i className="num">{naira(q.price)}</i></span>
              </button>)
          })}
        </div>
      </div>
    </section>
  )
}
