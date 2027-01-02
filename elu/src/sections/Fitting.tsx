import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Icon } from '../components/Icon'
import { OrderWell } from '../components/PieceCard'
import { LOOKS } from '../data/looks'
import { cardPic, img, mustPiece } from '../data/pieces'
import { Mirror, load } from '../lib/dress'
import { naira } from '../lib/money'
import { gsap, still, useNear } from '../lib/motion'
import '../styles/fitting.css'

const N = LOOKS.length
const mod = (i: number) => ((i % N) + N) % N
const src = (pic: string) => img(`look/${pic}`)

export function Fitting() {
  const [root, near] = useNear<HTMLElement>('40%')
  const [at, setAt] = useState(0); const [pose, setPose] = useState(0); const [busy, setBusy] = useState(false)
  const cv = useRef<HTMLCanvasElement>(null); const mirror = useRef<Mirror | null>(null); const wheel = useRef<HTMLDivElement>(null); const stage = useRef<HTMLDivElement>(null)
  const spin = useRef({ pos: 0 }); const touched = useRef(false); const now = useRef(0)
  const look = LOOKS[at]!; const p = mustPiece(look.piece)

  /* the wheel: cards sit on a big circle whose middle is off the page */
  const place = useCallback(() => {
    const el = wheel.current; if (!el) return
    const flat = getComputedStyle(el).getPropertyValue('--flat').trim() === '1'; const R = parseFloat(getComputedStyle(el).getPropertyValue('--R')) || 360
    for (const [i, c] of [...el.children].entries()) {
      let d = mod(i - spin.current.pos); if (d > N / 2) d -= N
      const a = d * (flat ? 0.3 : 0.5); const far = Math.abs(d); const e = c as HTMLElement
      const along = R * Math.sin(a); const back = R * (1 - Math.cos(a))
      e.style.transform = flat ? `translate(-50%,0) translate(${along.toFixed(1)}px,${(back * 1.1).toFixed(1)}px) rotate(${(d * 9).toFixed(2)}deg)` : `translate(0,-50%) translate(${back.toFixed(1)}px,${along.toFixed(1)}px) rotate(${(-d * 6).toFixed(2)}deg)`
      e.classList.toggle('up', !flat && d < -0.5); e.style.zIndex = String(20 - Math.round(far * 2)); e.style.opacity = String(Math.max(0, Math.min(1, 3.4 - far)).toFixed(3)); e.style.visibility = far > 3.3 ? 'hidden' : 'visible'
    }
  }, [])
  useLayoutEffect(() => { place(); const ro = new ResizeObserver(() => { place(); mirror.current?.size() }); ro.observe(wheel.current!); ro.observe(stage.current!); return () => ro.disconnect() }, [place])

  useEffect(() => { if (!near) return; const m = new Mirror(cv.current!); mirror.current = m; m.size(); void m.wear(src(LOOKS[now.current]!.pics[0]!), p.dye, false); return () => m.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [near])
  useEffect(() => { if (!near) return; for (const d of [1, -1, 2, -2]) void load(src(LOOKS[mod(at + d)]!.pics[0]!)).catch(() => undefined); const two = look.pics[1]; if (two) void load(src(two)).catch(() => undefined) }, [near, at, look])

  const pick = useCallback((i: number, glide = true) => {
    const k = mod(i); let d = k - mod(spin.current.pos); if (d > N / 2) d -= N; if (d < -N / 2) d += N
    gsap.to(spin.current, { pos: spin.current.pos + d, duration: still() ? 0 : glide ? 0.9 : 0.5, ease: 'power3.out', overwrite: true, onUpdate: place })
    if (k === now.current) return
    now.current = k; setAt(k); setPose(0); setBusy(true)
    stage.current?.animate([{ '--rip': 0 }, { '--rip': 1 }] as unknown as Keyframe[], 1)
    void mirror.current?.wear(src(LOOKS[k]!.pics[0]!), mustPiece(LOOKS[k]!.piece).dye, true).then((ok) => { if (ok) setBusy(false) })
  }, [place])

  // the first time you see the room, one outfit changes by itself so you know what the cards do
  useEffect(() => {
    const el = stage.current; if (!el || still()) return
    const io = new IntersectionObserver((es) => { if (es[0]!.isIntersecting) { io.disconnect(); window.setTimeout(() => { if (!touched.current) pick(1) }, 1100) } }, { threshold: 0.55 })
    io.observe(el); return () => io.disconnect()
  }, [pick])

  const turn = () => { const n = (pose + 1) % look.pics.length; setPose(n); void mirror.current?.wear(src(look.pics[n]!), p.dye, false) }
  const swap = (who: 'him' | 'her') => { if (look.who === who) return; touched.current = true; let best = -1; let bd = 99; LOOKS.forEach((l, i) => { if (l.who !== who) return; const d = Math.min(mod(i - at), mod(at - i)); if (d < bd) { bd = d; best = i } }); pick(best) }

  const drag = useRef<{ a: number; pos: number; moved: boolean } | null>(null)
  const axis = (e: React.PointerEvent) => (getComputedStyle(wheel.current!).getPropertyValue('--flat').trim() === '1' ? e.clientX : e.clientY)
  return (
    <section ref={root} className="fit" id="fitting" aria-labelledby="fit-h" style={{ '--dye': p.dye, '--mat': p.ground } as React.CSSProperties}>
      <div className="fit__in">
        <div className="fit__words">
          <span className="pill fit__tag">Fitting room</span>
          <h2 id="fit-h" className="h-xl">Infinite space<br /><em>to try it on</em></h2>
          <p className="lead">Tap any outfit and watch it go on, from the hem up. You see it on a body before you buy it.</p>
        </div>
        <div ref={stage} className="fit__stage" data-busy={busy}>
          <span className="fit__glow" /><span className="fit__pool"><i key={at} /><i key={`${at}b`} /></span>
          <canvas ref={cv} role="img" aria-label={`${look.who === 'him' ? 'A man' : 'A woman'} wearing the ${p.name}${look.worn ? `, ${look.worn}` : ''}`} />
          <div className="fit__tools">
            <div className="seg" role="group" aria-label="Who is wearing it">{(['him', 'her'] as const).map((w) => <button key={w} type="button" aria-pressed={look.who === w} onClick={() => swap(w)}>{w === 'him' ? 'Him' : 'Her'}</button>)}</div>
            {look.pics.length > 1 && <button type="button" className="fit__turn" onClick={turn}><Icon name="turn" size={19} /><span>Move</span></button>}
          </div>
        </div>
        <div className="fit__buy">
          <div className="fit__name" aria-live="polite"><b key={p.id}>{p.name}</b><span className="num" key={`${p.id}n`}>{naira(p.price)}</span></div>
          <div className="fit__well"><OrderWell p={p} /></div>
        </div>
        <div
          ref={wheel} className="fit__wheel" role="group" aria-label="Outfits"
          onPointerDown={(e) => { if (e.pointerType === 'mouse' && e.button) return; drag.current = { a: axis(e), pos: spin.current.pos, moved: false } }}
          onPointerMove={(e) => { const d = drag.current; if (!d) return; const by = axis(e) - d.a; if (!d.moved && Math.abs(by) > 7) { d.moved = true; touched.current = true; e.currentTarget.setPointerCapture(e.pointerId); gsap.killTweensOf(spin.current) } if (d.moved) { spin.current.pos = d.pos - by / 105; place() } }}
          onPointerUp={() => { const d = drag.current; drag.current = null; if (d?.moved) pick(Math.round(spin.current.pos), false) }}
          onPointerCancel={() => { const d = drag.current; drag.current = null; if (d?.moved) pick(Math.round(spin.current.pos), false) }}
          onKeyDown={(e) => { const s = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0; if (!s) return; e.preventDefault(); touched.current = true; pick(now.current + s); (wheel.current!.children[mod(now.current)] as HTMLElement).focus({ preventScroll: true }) }}
        >
          {LOOKS.map((l, i) => { const q = mustPiece(l.piece); return (
            <button key={l.id} type="button" className="oc" aria-pressed={i === at} tabIndex={i === at ? 0 : -1} aria-label={`Wear the ${q.name}`} style={{ background: q.ground }} onClick={(e) => { if (e.detail && drag.current?.moved) return; touched.current = true; pick(i) }}>
              {near && <img src={cardPic(q)} alt="" width={640} height={800} draggable={false} />}<span>{q.name}</span>
            </button>) })}
        </div>
      </div>
    </section>
  )
}
