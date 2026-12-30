/**
 * Build your own. The glass hangs from five cords that run over the top of the panel; each comes back down with a tag on it.
 * Pull a tag and the glass jumps. The docket beside it does the same job for keyboards, screen readers and people in a hurry.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { DEFAULT_BUILD, ICES, MILKS, SHOTS, SIZES, SWEETS, type Build } from '../data/drinks'
import { buildPrice } from '../lib/order'
import { naira } from '../lib/money'
import { pour } from '../lib/cup'
import { look } from '../lib/look'
import { SWEET_COLOR, recipe } from '../lib/liquid'
import { clamp, reduced, useFrame } from '../lib/motion'
import { Rope } from '../lib/rope'
import { Spring } from '../lib/spring'
import { sfx } from '../lib/sound'
import { GLASS, type Pour } from '../lib/brew'
import { Glass, type GlassHandle } from '../components/Glass'
import { Icon } from '../components/Icon'
import '../styles/strings.css'

type Key = keyof Build
const CORDS: { key: Key; name: string; list: readonly { id: string | number; name: string; add: number }[]; x: [number, number]; len: [number, number]; rim: number }[] = [
  { key: 'size', name: 'Size', list: SIZES, x: [0.1, 0.12], len: [0.2, 0.15], rim: -1 },
  { key: 'milk', name: 'Milk', list: MILKS, x: [0.255, 0.31], len: [0.36, 0.27], rim: -0.62 },
  { key: 'shots', name: 'Shots', list: SHOTS, x: [0.5, 0.5], len: [0.12, 0.09], rim: 0 },
  { key: 'ice', name: 'Ice', list: ICES, x: [0.745, 0.69], len: [0.36, 0.27], rim: 0.62 },
  { key: 'sweet', name: 'Sweet', list: SWEETS, x: [0.9, 0.88], len: [0.2, 0.15], rim: 1 },
]
const SCALE = { s: 0.84, m: 0.93, l: 1.03 }
const PULL = 54 // how far before it clicks

export function Strings() {
  const [b, setB] = useState<Build>(DEFAULT_BUILD)
  const [name, setName] = useState('')
  const stage = useRef<HTMLDivElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const hang = useRef<HTMLDivElement>(null)
  const shadow = useRef<HTMLSpanElement>(null)
  const glass = useRef<GlassHandle>(null)
  const tags = useRef<(HTMLButtonElement | null)[]>([])
  const now = useRef(b)
  now.current = b

  const change = (i: number, by = 1) => {
    const c = CORDS[i]!
    setB((v) => ({ ...v, [c.key]: c.list[(c.list.findIndex((o) => o.id === v[c.key]) + by + c.list.length) % c.list.length]!.id }))
    sfx.cord(i)
    glass.current?.stir(1.1)
    rig.kick(i)
  }

  const rig = useMemo(() => {
    const ropes = CORDS.map(() => new Rope(0, -40, 60, 11))
    const rest = CORDS.map(() => 100)
    const len = CORDS.map(() => new Spring(100, 420, 22))
    const buzz = CORDS.map(() => 0)
    const s = { y: new Spring(-260, 90, 9), x: new Spring(0, 60, 7), r: new Spring(0, 80, 6), size: new Spring(SCALE.m, 200, 14), wave: new Spring(0, 30, 3), slosh: new Spring(0, 120, 5) }
    const pourOf = { amount: new Spring(0.6, 26, 9), dark: new Spring(0.34, 26, 9), run: new Spring(0, 5, 4.6), }
    let W = 0, H = 0, wide = true
    let milk = '#FBEEDC', sweet = '#b8621b'
    const hold: ({ x: number; y: number; armed: boolean } | null)[] = CORDS.map(() => null)
    return {
      hold, ropes, rest, buzz,
      size: () => ({ W, H }),
      kick(i: number) { buzz[i] = 1; s.y.v -= 460; s.r.v += (i - 2) * 24 || 14; s.wave.v += 9 },
      top: (i: number) => ({ x: CORDS[i]!.x[wide ? 0 : 1] * W, y: -6 }),
      step(dt: number, t: number) {
        const el = stage.current!, still = reduced()
        if (el.clientWidth && el.clientHeight && (el.clientWidth !== W || el.clientHeight !== H)) {
          const first = !W
          W = el.clientWidth; H = el.clientHeight; wide = W > 560
          CORDS.forEach((c, i) => {
            rest[i] = c.len[wide ? 0 : 1] * H
            len[i]!.jump(rest[i])
            const p = this.top(i)
            ropes[i] = new Rope(p.x, p.y - (first && !still ? rest[i]! : 0), rest[i]!, 11)
            if (first) ropes[i]!.nudge((i % 2 ? 1 : -1) * 8)
          })
        }
        // Not laid out yet: dividing by nothing here would tilt the glass for good.
        if (!W || !H) return
        const v = now.current
        // ropes and tags
        let lift = 0, lean = 0, side = 0
        CORDS.forEach((_, i) => {
          const p = this.top(i), h = hold[i]!, L = len[i]!, rope = ropes[i]!
          if (h) { const d = Math.hypot(h.x - p.x, h.y - p.y); L.jump(Math.max(rest[i]!, d)) } else { L.to = rest[i]!; still ? L.jump() : L.step(dt) }
          rope.length = L.x
          const pull = Math.max(0, L.x - rest[i]!)
          lift += pull; lean += (pull * (p.x - W / 2)) / W; side += (pull * (p.x - W / 2)) / W
          if (still) rope.pts.forEach((n, k) => { n.x = n.px = p.x; n.y = n.py = p.y + (L.x * k) / 10 })
          else { rope.step(dt, p, h, 2400, 1); if (!h && Math.random() < 0.004) rope.nudge((Math.random() - 0.5) * 2.4) }
          const e = rope.end, q = rope.pts[8]!
          const a = clamp((Math.atan2(e.x - q.x, e.y - q.y) * -180) / Math.PI, -42, 42)
          tags.current[i]!.style.transform = `translate(${e.x.toFixed(1)}px, ${e.y.toFixed(1)}px) translateX(-50%) rotate(${a.toFixed(2)}deg)`
          buzz[i]! *= Math.exp(-dt * 3.4)
        })
        // the glass
        s.y.to = -Math.min(76, lift * 0.55); s.x.to = side * 0.32; s.r.to = lean * 0.2; s.size.to = SCALE[v.size]; s.wave.to = 0; s.slosh.to = -s.r.v * 0.0016
        for (const k of Object.values(s)) still ? k.jump() : k.step(dt)
        const idle = still ? 0 : Math.sin(t * 0.9) * 1.1
        const g = hang.current!
        const r = s.r.x + idle
        g.style.transform = `translate(${s.x.x.toFixed(2)}px, ${s.y.x.toFixed(2)}px) rotate(${r.toFixed(3)}deg) scale(${s.size.x.toFixed(4)})`
        shadow.current!.style.transform = `translateX(calc(-50% + ${(s.x.x - Math.sin((r * Math.PI) / 180) * g.offsetHeight).toFixed(1)}px)) scale(${(s.size.x * (1 + s.y.x / 420)).toFixed(3)})`
        shadow.current!.style.opacity = String(clamp(0.9 + s.y.x / 120, 0.2, 0.9))
        // cords between the top edge and the rim
        const gw = g.offsetWidth, gh = g.offsetHeight, ox = g.offsetLeft + s.x.x, oy = g.offsetTop + s.y.x
        const cos = Math.cos((r * Math.PI) / 180) * s.size.x, sin = Math.sin((r * Math.PI) / 180) * s.size.x
        const lines = svg.current!.children
        CORDS.forEach((c, i) => {
          const p = this.top(i)
          const lx = GLASS.rimX * c.rim * gw, ly = (GLASS.rimY + (i === 2 ? -1 : Math.sqrt(1 - c.rim * c.rim)) * GLASS.rimRy) * gh
          const x = ox + lx * cos - ly * sin, y = oy + lx * sin + ly * cos
          const wob = still ? 0 : Math.sin(t * 46 + i) * buzz[i]! * 13
          const d = `M${p.x.toFixed(1)} ${p.y}Q${((p.x + x) / 2 + wob).toFixed(1)} ${((p.y + y) / 2).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`
          lines[i]!.setAttribute('d', d)
          const pull = ropes[i]!.path()
          lines[i + 5]!.setAttribute('d', pull)
          lines[i + 10]!.setAttribute('d', pull)
          lines[i + 15]!.setAttribute('cx', x.toFixed(1)); lines[i + 15]!.setAttribute('cy', y.toFixed(1))
        })
        // what is in it
        const mixed = recipe({ id: 'build', build: v })
        if (v.milk !== 'none') milk = mixed.milk
        if (v.sweet !== 'none') sweet = mixed.sweet
        pourOf.amount.to = mixed.amount; pourOf.dark.to = mixed.dark; pourOf.run.to = mixed.run
        for (const k of Object.values(pourOf)) still ? k.jump() : k.step(dt)
        const look: Pour = {
          milk, sweet, amount: Math.max(0, pourOf.amount.x), dark: clamp(pourOf.dark.x), run: clamp(pourOf.run.x),
          level: 1, tilt: clamp(-r * 0.0018 + s.slosh.x * 0.16, -0.03, 0.03), wave: clamp(s.wave.x, -1.6, 1.6),
        }
        glass.current!.frame(dt, t, look)
      },
    }
  }, [])

  useFrame(stage, (dt, t) => rig.step(dt, t))

  // Under React's strict double mount the rig keeps its size, so nothing else to clean up here.
  useEffect(() => () => { rig.hold.fill(null) }, [rig])

  const grab = (i: number) => (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button) return
    const box = stage.current!.getBoundingClientRect()
    const end = rig.ropes[i]!.end
    const off = { x: end.x - (e.clientX - box.left), y: end.y - (e.clientY - box.top) }
    const start = { x: e.clientX, y: e.clientY }
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    let moved = false, fired = false
    const state = { x: end.x, y: end.y, armed: true }
    const move = (m: PointerEvent) => {
      if (!moved && Math.hypot(m.clientX - start.x, m.clientY - start.y) < 5) return
      moved = true
      const b2 = stage.current!.getBoundingClientRect()
      const p = rig.top(i)
      let x = m.clientX - b2.left + off.x - p.x, y = m.clientY - b2.top + off.y - p.y
      const d = Math.hypot(x, y) || 1, far = rig.rest[i]! + 118
      // Rubbery past the end, so it never feels like it snapped.
      const k = d > far ? (far + (d - far) * 0.16) / d : 1
      x *= k; y *= k
      state.x = p.x + x; state.y = p.y + Math.max(20, y)
      rig.hold[i] = state
      const pull = Math.min(d, far) - rig.rest[i]!
      if (state.armed && pull > PULL) { state.armed = false; fired = true; navigator.vibrate?.(14); change(i) }
      if (!state.armed && pull < 14) state.armed = true
    }
    const up = () => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up)
      rig.hold[i] = null
      if (moved && !fired) sfx.tick()
      if (moved) { const eat = (c: Event) => { c.preventDefault(); c.stopPropagation() }; el.addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => el.removeEventListener('click', eat, { capture: true }), 60) }
    }
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up)
  }
  /** A tap, a key or the docket: the cord pulls itself. */
  const tug = (i: number, by = 1) => {
    change(i, by)
    if (reduced()) return
    const p = rig.top(i), e = rig.ropes[i]!.end
    const h = { x: e.x, y: e.y, armed: false }
    const t0 = performance.now()
    const go = (n: number) => {
      const k = (n - t0) / 210
      if (k >= 1 || (rig.hold[i] && rig.hold[i] !== h)) { if (rig.hold[i] === h) rig.hold[i] = null; return }
      h.x = p.x + (e.x - p.x) * 0.4
      h.y = p.y + rig.rest[i]! + Math.sin(k * Math.PI * 0.62) * 78
      rig.hold[i] = h
      requestAnimationFrame(go)
    }
    requestAnimationFrame(go)
  }

  const price = buildPrice(b)
  const line = { id: 'build', build: b, ...(name.trim() ? { label: name.trim() } : {}) }
  const pickOf = (c: (typeof CORDS)[number]) => c.list.find((o) => o.id === b[c.key])!
  const cubes = ICES.find((o) => o.id === b.ice)!.cubes

  return (
    <section className="strings panel clip" id="strings" aria-labelledby="strings-t">
      <div className="strings-copy">
        <h2 id="strings-t">You pull the strings.</h2>
        <p>Five cords, one glass. Pull one and see what it changes.</p>
        <div className="docket">
          <ul>
            {CORDS.map((c, i) => {
              const on = pickOf(c)
              return (
                <li key={c.key}>
                  <button onClick={() => tug(i)} aria-label={`${c.name}: ${on.name}${on.add ? `, ${on.add > 0 ? 'plus' : 'minus'} ${naira(Math.abs(on.add))}` : ''}. Change it.`}>
                    <span>{c.name}</span>
                    <b>{on.name}</b>
                    <i aria-hidden="true">{c.list.map((o) => <u key={o.id} data-on={o.id === on.id || undefined} />)}</i>
                    <em className="num">{on.add ? `${on.add > 0 ? '+' : '−'}${naira(Math.abs(on.add))}` : ''}</em>
                  </button>
                </li>
              )
            })}
          </ul>
          <label className="docket-name"><span>Name on the cup</span><input value={name} maxLength={12} placeholder="Yours, or a rude one" autoComplete="off" onChange={(e) => setName(e.target.value)} /></label>
          <div className="docket-foot">
            <p className="big num" aria-live="polite">{naira(price)}</p>
            <button className="btn" onClick={() => pour(line, look(line), glass.current?.el)}>Add to your cup</button>
          </div>
        </div>
      </div>

      <div className="stage" ref={stage}>
        <span className="stage-light" aria-hidden="true" />
        <span className="stage-shadow" ref={shadow} aria-hidden="true" />
        <div className="hang" ref={hang}><Glass ref={glass} cubes={cubes} label={name.trim()} /></div>
        <svg className="cords" ref={svg} aria-hidden="true">
          {CORDS.map((c) => <path key={c.key} className="cord-thin" />)}
          {CORDS.map((c) => <path key={c.key} className="cord" />)}
          {CORDS.map((c) => <path key={c.key} className="cord-twist" />)}
          {CORDS.map((c) => <circle key={c.key} r="4" />)}
        </svg>
        {CORDS.map((c, i) => {
          const on = pickOf(c)
          return (
            <button
              key={c.key} className="tag" ref={(e) => { tags.current[i] = e }} onPointerDown={grab(i)} onClick={() => tug(i)}
              onKeyDown={(e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); tug(i, d) } }}
              aria-label={`${c.name} cord: ${on.name}. Pull to change.`}
            >
              <Sign k={c.key} b={b} />
              <b>{on.name}</b>
              <span className="num">{on.add ? `${on.add > 0 ? '+' : '−'}${naira(Math.abs(on.add))}` : c.name}</span>
            </button>
          )
        })}
      </div>
      <p className="strings-hint"><Icon name="arrow" size={18} /> Pull a tag down until it clicks</p>
    </section>
  )
}

/** The little picture on each tag. */
function Sign({ k, b }: { k: Key; b: Build }) {
  if (k === 'size') { const h = { s: 20, m: 26, l: 32 }[b.size]; return <svg viewBox="0 0 40 36" aria-hidden="true"><path d={`M${20 - h * 0.4} ${34 - h}h${h * 0.8}l-${h * 0.08} ${h - 3}a3 3 0 0 1-3 3H${20 - h * 0.32 + 3}a3 3 0 0 1-3-3Z`} fill="#c98a4e" /></svg> }
  if (k === 'milk') { const m = MILKS.find((o) => o.id === b.milk)!; return <svg viewBox="0 0 40 36" aria-hidden="true"><path d="M20 3c6 8 10 13 10 19a10 10 0 0 1-20 0c0-6 4-11 10-19Z" fill={b.milk === 'none' ? 'none' : m.tint} stroke="#1e1310" strokeWidth="2.2" />{b.milk === 'none' && <path d="M9 32 31 6" stroke="#1e1310" strokeWidth="2.200" strokeLinecap="round" />}</svg> }
  if (k === 'shots') return <svg viewBox="0 0 40 36" aria-hidden="true">{Array.from({ length: b.shots }, (_, n) => { const x = 20 + (n - (b.shots - 1) / 2) * 9.6; return <g key={n} transform={`rotate(18 ${x} 18)`}><ellipse cx={x} cy="18" rx="5" ry="8.400" fill="#4a2413" /><path d={`M${x} 10.500c-2.600 5 2.600 9 0 15`} stroke="#c98a4e" strokeWidth="1.300" fill="none" /></g> })}</svg>
  if (k === 'ice') { const n = { none: 0, some: 1, loads: 3 }[b.ice]; return <svg viewBox="0 0 40 36" aria-hidden="true">{n === 0 ? <path d="M12 11h16v16H12ZM9 32 31 6" fill="none" stroke="#1e1310" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" /> : [[20, 18, 12, 15], [11, 25, 10, -10], [30, 24, 10, 28]].slice(0, n).map(([x, y, s, r], j) => <rect key={j} x={x! - s! / 2} y={(n === 1 ? y! : y! - (j ? 0 : 7)) - s! / 2} width={s} height={s} rx="3" transform={`rotate(${r} ${x} ${y})`} fill="#cfe6ee" stroke="#1e1310" strokeWidth="2" />)}</svg> }
  return <svg viewBox="0 0 40 36" aria-hidden="true"><path d="M8 8c5-5 19-5 24 0v7c0 4-3 3-3 7s-4 4-4 0-3-3-3 1 0 9-3 9-3-5-3-9-3-4-3 0-4 3-4-2-1-3-1-7Z" fill={b.sweet === 'none' ? 'none' : SWEET_COLOR[b.sweet]} stroke="#1e1310" strokeWidth="2.200" strokeLinejoin="round" /></svg>
}
