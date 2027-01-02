import { useEffect, useMemo, useRef, useState } from 'react'
import { Icon } from '../components/Icon'
import { PIECES, img, mustPiece, search } from '../data/pieces'
import { naira } from '../lib/money'
import { still, useSeen } from '../lib/motion'
import { go, wear } from '../lib/route'
import { seek } from '../lib/seek'
import '../styles/find.css'

const TRY = ['a wedding', 'casual Friday', 'something blue', 'a cold office', 'normal jeans', 'rain', 'the gym', 'Eid', 'a gift']
const rnd = (i: number, k: number) => { const v = Math.sin(i * 91.7 + k * 47.3) * 43758.5453; return v - Math.floor(v) }
/** every piece has a place on one of three rings: a quarter of them on the inside, a third in the middle, the rest outside */
const A = Math.round(PIECES.length * 0.25); const B = Math.round(PIECES.length * 0.34)
const RINGS = [{ n: A, rx: 0.56, ry: 0.66, v: 0.05 }, { n: B, rx: 0.79, ry: 0.86, v: 0.034 }, { n: PIECES.length - A - B, rx: 1.02, ry: 1.02, v: 0.024 }]
const PLACE = (() => { const out: { ring: number; a: number; rot: number; size: number }[] = []; RINGS.forEach((r, ring) => { for (let i = 0; i < r.n; i++) out.push({ ring, a: (i / r.n) * Math.PI * 2 + ring * 0.7 + (rnd(i, ring) - 0.5) * 0.24, rot: (rnd(i + 20, ring) - 0.5) * 74, size: 0.5 + rnd(i + 50, ring) * 0.17 }) }); return out })()
/** mixed so that neighbours on a ring are different kinds of clothes */
const HOP = PIECES.length % 13 ? 13 : 11
const ORDER = PIECES.map((_, i) => PIECES[(i * HOP) % PIECES.length]!)
const BASE = 156

export function Find() {
  const ref = useRef<HTMLElement>(null); const stage = useRef<HTMLDivElement>(null); const [q, setQ] = useState(''); const [pick, setPick] = useState<string | null>(null); const [hint, setHint] = useState(0); const [cols, setCols] = useState(5)
  const hits = useMemo(() => (q.trim() ? search(q) : []), [q]); const shown = useMemo(() => (pick ? [mustPiece(pick)] : hits.slice(0, cols)), [pick, hits, cols])
  const live = useRef<{ slots: Map<string, number>; spin: number; seen: boolean }>({ slots: new Map(), spin: 0, seen: false })
  live.current.slots = useMemo(() => new Map(shown.map((p, i) => [p.id, i])), [shown])
  useSeen(ref, (s) => { live.current.seen = s })
  useEffect(() => { const f = () => setCols(innerWidth < 560 ? 3 : innerWidth < 1000 ? 4 : 5); f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f) }, [])
  useEffect(() => { if (still()) return; const t = window.setInterval(() => { if (live.current.seen) setHint((h) => (h + 1) % TRY.length) }, 2400); return () => window.clearInterval(t) }, [])

  useEffect(() => {
    const el = stage.current!; const els = [...el.querySelectorAll<HTMLElement>('.orb')]; const S = els.map(() => ({ x: 0, y: 0, r: 0, s: 0.2, o: 0, a: 0 })); const calm = still(); let raf = 0; let last = performance.now(); let turn = 0; let first = true
    const row = el.querySelector<HTMLElement>('.find__row')!
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame); const L = live.current; if (!L.seen && !first) { last = t; return }
      const dt = Math.min(0.05, (t - last) / 1000); last = t; const W = el.clientWidth; const H = el.clientHeight; L.spin *= Math.pow(0.16, dt); turn += dt * (1 + L.spin) * (calm ? 0 : 1)
      const n = L.slots.size; const gap = W < 560 ? 12 : 20; const w = n === 1 ? Math.min(190, W * 0.42) : Math.min(BASE, (Math.min(W - 32, 960) - gap * (n - 1)) / Math.max(1, n)); const ry = row.getBoundingClientRect().top - el.getBoundingClientRect().top + w * 0.625
      const k = first || calm ? 1 : 1 - Math.pow(0.002, dt)
      els.forEach((e, i) => {
        const p = PLACE[i]!; const ring = RINGS[p.ring]!; const s = S[i]!; const slot = L.slots.get(e.dataset.id!)
        const ang = p.a + turn * ring.v; const ox = Math.cos(ang) * ring.rx * (W / 2) * (W < 700 ? 1.25 : 1); const oy = Math.sin(ang) * ring.ry * (H / 2)
        let x = W / 2 + ox; let y = H / 2 + oy; let r = p.rot + Math.sin(ang * 2) * 8; let sc = p.size * (W < 700 ? 0.72 : 1); let o = 1
        if (slot !== undefined) { x = W / 2 + (slot - (n - 1) / 2) * (w + gap); y = ry; r = 0; sc = w / BASE } else {
          const d = Math.hypot(ox / (W / 2), (oy / (H / 2)) * 0.82); const edge = Math.max(0, Math.min(1, (Math.min(y, H - y) + 10) / 120)); o = Math.max(0.1, Math.min(1, (d - 0.5) / 0.4)) * edge * (n ? 0.3 : 1)
          if (n && Math.abs(y - ry) < w && Math.abs(ox) < ((n + 0.4) * (w + gap)) / 2) o *= 0.15
        }
        s.x += (x - s.x) * k; s.y += (y - s.y) * k; s.r += (r - s.r) * k; s.s += (sc - s.s) * k; s.o += (o - s.o) * k
        e.style.transform = `translate3d(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px,0) translate(-50%,-50%) rotate(${s.r.toFixed(2)}deg) scale(${s.s.toFixed(3)})`; e.style.opacity = s.o.toFixed(3); e.style.zIndex = slot !== undefined ? '5' : '0'; if (slot !== undefined) e.style.setProperty('--k', (w / BASE).toFixed(3))
      }); first = false
    }
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf)
  }, [])

  const surprise = () => { live.current.spin = 46; setQ(''); setPick(null); window.setTimeout(() => setPick((was) => { const left = PIECES.filter((p) => p.id !== was); return left[Math.floor(Math.random() * left.length)]!.id }), still() ? 0 : 900) }
  const all = (e?: React.FormEvent) => { e?.preventDefault(); if (q.trim() && !hits.length) return; seek.put(q.trim()); go('#shop') }
  const open = shown.length > 0; const note = pick ? `Try the ${mustPiece(pick).name}` : q.trim() ? (hits.length ? `${hits.length} ${hits.length === 1 ? 'piece' : 'pieces'} for ${q.trim()}` : `Nothing for ${q.trim()} yet. Try blue, wedding or jeans.`) : ''
  return (
    <section ref={ref} className="find" id="find" aria-labelledby="find-h" data-open={open || !!q.trim()}>
      <div ref={stage} className="find__stage">
        {ORDER.map((p) => { const on = live.current.slots.has(p.id); return <a key={p.id} href={wear(p.id)} className="orb" data-id={p.id} data-on={on} tabIndex={on ? 0 : -1} aria-hidden={!on} draggable={false}><img src={img(`thumb/${p.pics[0]}`)} alt="" width={300} height={375} draggable={false} style={{ background: p.ground }} /><span className="orb__cap"><b>{p.name}</b><i className="num">{naira(p.price)}</i></span></a> })}
        <div className="find__mid">
          <p className="find__badge"><span><Icon name="grid" size={16} /></span>{PIECES.length} pieces, one workshop</p>
          <h2 id="find-h" className="h-xl">Where are<br />you going in it?</h2>
          <form role="search" className="find__bar" onSubmit={all}>
            <Icon name="search" size={22} /><span className="find__try" aria-hidden="true" hidden={!!q}>Try <em key={hint}>{TRY[hint]}</em></span>
            <input value={q} onChange={(e) => { setQ(e.target.value); setPick(null) }} type="search" enterKeyHint="search" autoComplete="off" spellCheck={false} aria-label="Search the clothes" />
            {q ? <button type="button" aria-label="Clear" onClick={() => setQ('')}><Icon name="x" size={18} w={2.3} /></button> : null}
          </form>
          <div className="find__row">
            <div className="find__btns" inert={open}><button type="button" className="btn btn--plain" onClick={() => all()}>Browse clothes</button><button type="button" className="btn btn--plain btn--sheet" onClick={surprise}>Surprise me</button></div>
          </div>
        </div>
        <div className="find__foot"><p aria-live="polite">{note}</p>{pick ? <button type="button" className="find__more" onClick={surprise}>Another one<Icon name="turn" size={18} /></button> : hits.length > shown.length ? <button type="button" className="find__more" onClick={() => all()}>See all {hits.length}<Icon name="right" size={18} /></button> : null}</div>
      </div>
    </section>
  )
}
