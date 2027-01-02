import { useEffect, useMemo, useRef, useState } from 'react'
import { img, mustPiece } from '../data/pieces'
import { naira } from '../lib/money'
import { gsap, still } from '../lib/motion'
import { wear } from '../lib/route'
import { Icon } from './Icon'
import '../styles/platform.css'

const CAST = [['agbada', 'agbada'], ['patch-set-2', 'patch-set'], ['ink-dress', 'ink-dress'], ['mango-sweat', 'mango-sweat'], ['royal-2', 'royal'], ['straight-jean', 'straight-jean'], ['sun-set', 'sun-set'], ['court-set', 'court-set']].map(([pic, id]) => ({ pic: pic!, p: mustPiece(id!) }))
const N = CAST.length; const STEP = (Math.PI * 2) / N
/** the same camera for the cloth-covered disc (CSS 3D) and for the people standing on it (sums below) */
const TILT = 75; const RAD = (TILT * Math.PI) / 180; const C = Math.cos(RAD); const SN = Math.sin(RAD)

/** A round platform with a tailor's tape for an edge. Drag it round; whoever is in front is for sale. */
export function Platform({ want }: { want?: string | undefined }) {
  const root = useRef<HTMLDivElement>(null); const [front, setFront] = useState(0); const api = useRef({ to: (_: number) => {}, by: (_: number) => {} })
  const ticks = useMemo(() => Array.from({ length: 150 }, (_, i) => i), [])
  useEffect(() => {
    const el = root.current!; const disc = el.querySelector<HTMLElement>('.pf__disc')!; const side = el.querySelector<SVGPathElement>('.pf__side')!; const foot = el.querySelector<SVGPathElement>('.pf__foot')!; const folk = [...el.querySelectorAll<HTMLElement>('.pf__who')]
    const o = { a: 0, up: 1 }; let R = 400; let D = 1360; let tween: gsap.core.Tween | null = null; let was = -1
    const proj = (r: number, t: number, h: number) => { const Y = r * Math.cos(t); const z = Y * SN + h * C; const s = D / (D - z); return { x: r * Math.sin(t) * s, y: (Y * C - h * SN) * s, s } }
    const size = () => {
      const W = el.clientWidth; if (!W || !el.clientHeight) return
      R = W < 700 ? Math.min(W * 0.62, 330) : Math.min(W * (W < 1000 ? 0.4 : 0.29), el.clientHeight * (W < 1000 ? 0.37 : 0.54), 500); D = R * 3.5
      el.style.setProperty('--R', `${R}px`); el.style.setProperty('--D', `${D}px`); el.style.setProperty('--tall', `${R * 1.02}px`)
      const ring = (h: number, r = R) => Array.from({ length: 73 }, (_, i) => { const q = proj(r, (i / 72) * Math.PI * 2, h); return `${q.x.toFixed(1)} ${q.y.toFixed(1)}` }).join('L')
      const T = R * 0.075; side.setAttribute('d', [0, 0.25, 0.5, 0.75, 1].map((k) => `M${ring(-T * k)}Z`).join('')); foot.setAttribute('d', `M${ring(-T * 1.55, R * 0.93)}Z`); draw()
    }
    const draw = () => {
      disc.style.transform = `translate(-50%,-50%) rotateX(${TILT}deg) rotateZ(${((-o.a * 180) / Math.PI).toFixed(3)}deg)`; let best = 0; let top = -2
      folk.forEach((f, i) => { const t = i * STEP + o.a; const q = proj(R * 0.7, t, 0); const c = Math.cos(t); const up = Math.max(0, Math.min(1, o.up)); f.style.transform = `translate(-50%,-97.9%) translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) scale(${(q.s * 0.94).toFixed(4)})`; f.style.zIndex = String(Math.round(c * 50) + 60); f.style.opacity = String((0.5 + 0.5 * Math.min(1, (c + 1) / 1.5)) * up); if (c > top) { top = c; best = i } })
      if (best !== was) { was = best; setFront(best) }
    }
    const glide = (a: number, duration = 1.05) => { tween?.kill(); if (still()) { o.a = a; draw(); return } tween = gsap.to(o, { a, duration, ease: 'power3.out', onUpdate: draw }) }
    const snap = (a: number) => Math.round(a / STEP) * STEP
    api.current = { by: (n) => glide(snap(o.a) + n * STEP), to: (i) => { let d = (-i * STEP - o.a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; glide(snap(o.a + d)) } }
    const ro = new ResizeObserver(size); ro.observe(el); size()
    if (!still()) { o.a = -2.6; o.up = 0; draw(); gsap.to(o, { up: 1, duration: 0.5 }); glide(0, 2.1) }
    let d: { x: number; a: number; t: number; v: number; id: number; moved: boolean } | null = null
    const down = (e: PointerEvent) => { if (e.button) return; tween?.kill(); d = { x: e.clientX, a: o.a, t: e.timeStamp, v: 0, id: e.pointerId, moved: false } }
    const move = (e: PointerEvent) => { if (!d || e.pointerId !== d.id) return; const a = d.a + (e.clientX - d.x) / (R * 0.9); if (!d.moved && Math.abs(e.clientX - d.x) > 6) { d.moved = true; el.setPointerCapture(e.pointerId); el.dataset.drag = 'true' } if (!d.moved) return; const dt = Math.max(1, e.timeStamp - d.t); d.v = d.v * 0.7 + ((a - o.a) / dt) * 0.3; d.t = e.timeStamp; o.a = a; draw() }
    const up = () => { if (!d) return; const q = d; d = null; if (q.moved) { glide(snap(o.a + q.v * 260)); window.setTimeout(() => { delete el.dataset.drag }, 0) } }
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up)
    const stop = (e: MouseEvent) => { if (el.dataset.drag) { e.preventDefault(); e.stopPropagation() } }; el.addEventListener('click', stop, true)
    return () => { tween?.kill(); ro.disconnect(); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('click', stop, true) }
  }, [])
  useEffect(() => { if (!want) return; const i = CAST.findIndex((c) => c.p.cat === want); if (i >= 0) api.current.to(i) }, [want])
  const now = CAST[front]!.p
  return (
    <div ref={root} className="pf" role="group" aria-label={`Turning platform with ${N} outfits`}>
      <div className="pf__world">
        <svg className="pf__rim" aria-hidden="true"><path className="pf__foot" /><path className="pf__side" /></svg>
        <div className="pf__cam"><div className="pf__disc"><svg viewBox="-500 -500 1000 1000" aria-hidden="true">
          <circle r="499" className="pf__top" /><circle r="452" className="pf__tape" />
          {ticks.map((i) => <path key={i} d={`M0 ${i % 5 ? -462 : i % 10 ? -454 : -448}V-482`} transform={`rotate(${i * 2.4})`} className="pf__tick" />)}
          {ticks.filter((i) => i % 10 === 0).map((i) => <text key={i} transform={`rotate(${i * 2.4 + 1.2}) translate(0 -422) rotate(180)`} className="pf__no">{i || 150}</text>)}
          <circle r="388" className="pf__cloth" /><circle r="374" className="pf__st" /><circle r="150" className="pf__st" /><circle r="138" className="pf__st" />
        </svg></div></div>
        {CAST.map((c, i) => <a key={c.pic} href={wear(c.p.id)} className="pf__who" draggable={false} aria-label={`${c.p.name}, ${naira(c.p.price)}`} onClick={(e) => { if (i !== front) { e.preventDefault(); e.stopPropagation(); api.current.to(i) } }}><img src={img(`stand/${c.pic}`)} alt="" width={720} height={1080} draggable={false} /></a>)}
      </div>
      <a className="pf__tag" href={wear(now.id)}><span><b key={now.id}>{now.name}</b><i className="num">{naira(now.price)}</i></span><Icon name="ne" size={18} w={2.2} /></a>
      <div className="pf__turn"><button type="button" className="round" aria-label="Turn left" onClick={() => api.current.by(1)}><Icon name="left" /></button><button type="button" className="round" aria-label="Turn right" onClick={() => api.current.by(-1)}><Icon name="right" /></button></div>
    </div>
  )
}
