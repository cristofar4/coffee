/**
 * One real iced coffee, cut on four planes. Scroll and a wire goes through it, the pieces drift apart, and the view travels
 * down them one at a time: what each is, how much of it there is, why it is there. Then it closes up again and you can buy it.
 * The words are cut by the same wire.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { item } from '../data/drinks'
import { naira } from '../lib/money'
import { pour } from '../lib/cup'
import { look } from '../lib/look'
import { clamp, mix, reduced, useFrame, useMedia } from '../lib/motion'
import { scrollTo } from '../lib/scroll'
import { Spring } from '../lib/spring'
import { sfx } from '../lib/sound'
import '../styles/sliced.css'

/** Where the wire goes through, as shares of the glass's height. */
const CUTS = [0.1933, 0.364, 0.5461, 0.7371]
const RATIO = 422 / 890
const GAP = 0.104

/**
 * box: where the piece sits in the picture of the whole glass. mid: the middle of what you see of it. x, r: how it drifts, as a
 * share of the glass's height, and in degrees. side: which way it slides when it is its turn.
 */
const LAYERS = [
  { box: [-0.02292, 0.00494, 1.04688, 0.30074], mid: 0.112, x: 0.012, r: 2.6, side: -1, name: 'Big ice', much: '1 cube', say: 'One big cube melts slower than a handful of small ones, so your last sip still tastes of coffee.' },
  { box: [0.00417, 0.11062, 1.00313, 0.36148], mid: 0.262, x: -0.03, r: -2.2, side: 1, name: 'Cold milk', much: '180 ml', say: 'Poured last and from high up, so it hits the coffee hard enough to bloom.' },
  { box: [0.02708, 0.28593, 0.95417, 0.36395], mid: 0.436, x: 0.032, r: 1.8, side: -1, name: 'The swirl', much: '0 stirs', say: 'Milk is heavier than iced coffee, so it sinks in ribbons. Watch it before you touch it.' },
  { box: [0.05208, 0.47259, 0.90208, 0.36346], mid: 0.622, x: -0.024, r: -2, side: 1, name: 'Two shots', much: '36 g', say: '18 g of beans in, 36 g of espresso out, 27 seconds. The reason you came.' },
  { box: [0.07708, 0.66815, 0.84896, 0.35852], mid: 0.836, x: 0.014, r: 1.2, side: -1, name: 'Nothing else', much: '0 syrup', say: 'No syrup, no powder, nothing hiding at the bottom.' },
] as const
const WHOLE = [0.01458, 0.00494, 0.97188, 0.98864]

/**
 * Real ice for the top layer, real beans for the shots. x, y, s are shares of the glass's height from its middle. When their layer
 * comes up they gather over it: near is where on a wide screen, over is where on an upright one.
 */
const LOOSE = [
  { src: 'ice4', x: -0.31, y: -0.5, s: 0.15, r: -14, z: 1.1, on: 2, near: [-0.13, -0.82], over: [-0.13, -0.8] },
  { src: 'ice2', x: 0.29, y: -0.6, s: 0.11, r: 20, z: 0.8, on: 2, near: [0.12, -0.87], over: [0.11, -0.85] },
  { src: 'ice1', x: 0.36, y: -0.36, s: 0.075, r: 8, z: 0.6, on: 2, near: [0.31, -0.74], over: [0.23, -0.77] },
  { src: 'bean1', x: -0.35, y: 0.1, s: 0.075, r: -30, z: 1.3, on: 5, near: [-0.34, 0.15], over: [-0.16, -0.01] },
  { src: 'bean3', x: 0.33, y: 0.15, s: 0.062, r: 24, z: 0.9, on: 5, near: [0.285, 0.05], over: [0.03, -0.055] },
  { src: 'bean4', x: -0.29, y: 0.3, s: 0.042, r: 70, z: 0.6, on: 5, near: [-0.29, 0.36], over: [-0.06, 0.03] },
  { src: 'bean2', x: 0.37, y: 0.33, s: 0.082, r: -52, z: 1.5, on: 5, near: [0.33, 0.43], over: [0.19, -0.09] },
  { src: 'bean5', x: 0.27, y: 0.02, s: 0.036, r: 10, z: 0.5, on: 5, near: [-0.27, 0.04], over: [0.17, 0.02] },
] as const

/** 0 whole, 1 cut and apart, 2 to 6 one layer each, 7 whole again. Each number is where that begins in the scroll. */
const STOPS = [0, 0.035, 0.15, 0.292, 0.434, 0.576, 0.718, 0.86, 1]
const stopAt = (p: number) => { let s = 0; while (s < 7 && p >= STOPS[s + 1]!) s++; return s }

const at = ([x, y, w, h]: readonly number[]): CSSProperties => ({ left: `${x! * 100}%`, top: `${y! * 100}%`, width: `${w! * 100}%`, height: `${h! * 100}%` })
const spring = (x: number, k = 70, c = 14.5) => new Spring(x, k, c)

/** A word in two halves, so the wire can go through it. */
const Cut = ({ children }: { children: string }) => <><span>{children}</span><span aria-hidden="true">{children}</span></>

export function Sliced() {
  const m = item('swirl')
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const rig = useRef<HTMLDivElement>(null)
  const whole = useRef<HTMLImageElement>(null)
  const wires = useRef<(HTMLSpanElement | null)[]>([])
  const pics = useRef<(HTMLImageElement | null)[]>([])
  const bits = useRef<(HTMLImageElement | null)[]>([])
  const says = useRef<(HTMLLIElement | null)[]>([])
  const tag = useRef<HTMLSpanElement>(null)
  const straw = useRef<HTMLDivElement>(null)
  const sky = useRef<HTMLDivElement>(null)
  const floor = useRef<HTMLSpanElement>(null)
  const tall = useMedia('(max-aspect-ratio: 1/1)')
  const calm = useMedia('(prefers-reduced-motion: reduce)')
  const [s, setS] = useState(0)
  const [seen, setSeen] = useState(false)
  const layer = s > 1 && s < 7 ? s - 2 : -1

  const now = useRef({ s, tall, calm, fresh: true, w: 0, h: 0, text: 0, wired: -1 })
  now.current.s = s; now.current.tall = tall; now.current.calm = calm
  const cam = useRef({ x: spring(0), y: spring(0), z: spring(1), strawY: spring(0, 34, 11) })
  const rigs = useRef(LAYERS.map((_, i) => ({ x: spring(0, 92 - i * 7, 10.5), y: spring(0, 92 - i * 7, 10.5), r: spring(0, 60, 7.5), z: spring(1, 120, 13), o: spring(1, 90, 19) })))
  const loose = useRef(LOOSE.map((_, i) => ({ s: spring(0, 70 - i * 4, 9.5), n: spring(0, 60 - i * 3, 11) })))
  const eye = useRef({ x: 0, y: 0, tx: 0, ty: 0 })

  // Measure the stage: how much room the words leave, and where the straw runs.
  useEffect(() => {
    const el = stage.current!, n = now.current
    const size = () => {
      n.w = el.clientWidth; n.h = el.clientHeight; n.fresh = true
      n.text = Math.max(...says.current.slice(1, 6).map((l) => (l ? l.offsetTop + l.offsetHeight : 0)))
      const cx = n.tall ? n.w / 2 : n.w * 0.665
      const a = n.tall ? [n.w * 0.07, n.h * 0.82] : [Math.max(cx - n.h * 0.46, n.w * 0.42), n.h * 0.8], b = n.tall ? [n.w * 0.95, n.h * 0.42] : [Math.min(n.w * 0.975, cx + n.h * 0.46), n.h * 0.17]
      if (n.calm && n.tall) { const l = says.current[0]!, y = l.offsetTop + l.offsetHeight + (l.parentElement?.offsetTop ?? 0); a[1] = y + n.w; b[1] = y + n.w * 0.28 }
      const dx = b[0]! - a[0]!, dy = b[1]! - a[1]!, st = straw.current!.style
      st.setProperty('--ax', `${a[0]}px`); st.setProperty('--ay', `${a[1]}px`); st.setProperty('--len', `${Math.hypot(dx, dy)}px`); st.setProperty('--ang', `${(Math.atan2(dy, dx) * 180) / Math.PI}deg`)
    }
    const ro = new ResizeObserver(size)
    ro.observe(el)
    void document.fonts?.ready.then(size)
    size()
    return () => ro.disconnect()
  }, [tall, calm])

  // The wire plays a note on its way through each layer, then everything lets go at once.
  const last = useRef(0)
  useEffect(() => {
    const was = last.current
    last.current = s
    if (s === was || reduced()) return
    if (was === 0 && s === 1) { const t = [0, 1, 2, 3].map((i) => setTimeout(() => sfx.cord(6 - i), i * 85)); t.push(setTimeout(sfx.burst, 430)); return () => t.forEach(clearTimeout) }
    if (s === 7 || s === 0) { const t = [0, 2, 4].map((n, i) => setTimeout(() => sfx.cord(n), 120 + i * 80)); return () => t.forEach(clearTimeout) }
    sfx.cord(7 - s)
  }, [s])

  useFrame(root, (dt, t) => {
    const n = now.current, box = root.current!.getBoundingClientRect(), H = rig.current!.offsetWidth / RATIO, W = H * RATIO
    if (!n.h || !H) return
    const p = n.calm ? 0.1 : clamp(-box.top / Math.max(1, box.height - innerHeight))
    const next = n.calm ? 1 : stopAt(p)
    if (next !== n.s) { n.s = next; setS(next) }
    if (!seen && box.top < innerHeight * 0.55) setSeen(true)
    const on = n.s > 1 && n.s < 7 ? n.s - 2 : -1, cut = n.s > 0 && n.s < 7, c = cam.current, e = eye.current
    // One clock for the whole cut: the wires go through, and only then does anything let go.
    if (!cut) n.wired = -1
    else if (n.wired === -1) n.wired = n.fresh || n.calm ? -9 : t
    const gone = cut ? (n.wired < 0 ? 9 : t - n.wired) : 0, open = gone > 0.5 ? 1 : 0
    CUTS.forEach((_, i) => {
      const q = clamp((gone - i * 0.075) / 0.46), a = clamp(q / 0.5), b = clamp((q - 0.5) / 0.5)
      wires.current[i]!.style.clipPath = `inset(-20px ${((1 - a * a * (3 - 2 * a)) * 100).toFixed(1)}% -20px ${(b * b * (3 - 2 * b) * 100).toFixed(1)}%)`
    })
    const step = (q: Spring) => (n.fresh || n.calm ? q.jump() : q.step(dt))
    e.x += (e.tx - e.x) * Math.min(1, dt * 5); e.y += (e.ty - e.y) * Math.min(1, dt * 5)

    // the view: the whole drink in the room the words leave, or right up to one piece
    const cx = n.calm && !n.tall ? n.w * 0.74 : n.tall ? n.w / 2 : n.w * 0.665
    const words = says.current[n.s === 7 ? 6 : 0], top = n.tall ? (words ? words.offsetTop + words.offsetHeight + (words.parentElement?.offsetTop ?? 0) + 24 : 200) : 78, end = n.calm && n.tall ? top + n.w * 1.1 : n.h - (n.tall ? 92 : 58)
    if (on < 0) {
      const size = cut ? H * (1.02 + GAP * 4) : H * 1.02
      c.z.to = Math.min((end - top) / size, 1); c.x.to = cx; c.y.to = (top + end) / 2
    } else {
      const l = LAYERS[on]!, mid = n.tall ? (n.text + n.h - 78) / 2 - n.h * 0.035 : n.h * 0.53
      c.z.to = n.tall ? Math.min(1, (n.h - 78 - n.text) / (H * 0.42)) : 1
      c.x.to = cx; c.y.to = mid - (l.mid - 0.5 + (on - 2) * GAP) * H * c.z.to
    }
    for (const q of [c.x, c.y, c.z]) step(q)
    rig.current!.style.visibility = 'visible'
    rig.current!.style.transform = `translate(${c.x.x.toFixed(2)}px, ${c.y.x.toFixed(2)}px) scale(${c.z.x.toFixed(4)})`
    c.strawY.to = on < 0 ? 0 : (1.6 - on) * n.h * (n.tall ? 0.028 : 0.06); step(c.strawY)
    straw.current!.style.transform = `translate3d(${(e.x * -14).toFixed(1)}px, ${c.strawY.x.toFixed(1)}px, 0)`
    sky.current!.style.transform = `rotate(${(p * 9 - 4.5).toFixed(2)}deg)`

    let below = 0, loosest = 0
    LAYERS.forEach((l, i) => {
      const k = rigs.current[i]!, mine = i === on
      const push = on < 0 || mine ? 0 : i < on ? (n.tall ? -0.2 : -0.045) : 0.03
      k.x.to = (l.x + (mine ? l.side * (n.tall ? 0.045 : 0.06) : 0)) * open; k.y.to = ((i - 2) * GAP + push) * open
      k.r.to = l.r * open * (mine ? 0.35 : 1); k.z.to = mine ? 1.035 : 1; k.o.to = n.tall && on >= 0 && i < on ? 0 : 1
      for (const q of [k.x, k.y, k.r, k.z, k.o]) step(q)
      const bob = n.calm ? 0 : Math.sin(t * 0.85 + i * 1.4) * 0.0055 * open
      const x = (k.x.x + e.x * (4 - i) * 0.005 * open) * H, y = (k.y.x + bob + e.y * (4 - i) * 0.003 * open) * H
      const el = pics.current[i]!
      el.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${(k.r.x + (n.calm ? 0 : Math.sin(t * 0.7 + i * 2) * 0.5 * open)).toFixed(3)}deg) scale(${k.z.x.toFixed(4)})`
      el.style.opacity = clamp(k.o.x).toFixed(3)
      if (mine && tag.current) tag.current.style.transform = `translate(${(x - l.side * W * (n.tall ? 0.4 : 0.47)).toFixed(1)}px, ${(y + (l.mid - 0.5 + (on === 0 ? 0.02 : 0.045)) * H).toFixed(1)}px)`
      if (i === 4) below = k.y.x
      loosest = Math.max(loosest, Math.abs(k.y.x), Math.abs(k.x.x), Math.abs(k.r.x) * 0.02)
    })
    // Swap the uncut photograph in only while the pieces are exactly shut.
    const shut = !open && loosest < 0.0035
    whole.current!.style.opacity = shut ? '1' : '0'
    root.current!.toggleAttribute('data-open', !!open)
    root.current!.toggleAttribute('data-shut', shut)
    floor.current!.style.transform = `translate(-50%, ${((0.55 + below * 0.55) * H).toFixed(1)}px) scale(${(1 - below * 0.9).toFixed(3)})`
    floor.current!.style.opacity = (1 - below * 1.6).toFixed(3)
    LOOSE.forEach((b, i) => {
      const { s: k, n: j } = loose.current[i]!, near = on >= 0 && b.on === n.s, go = n.tall ? b.over : b.near, f = n.calm ? 0 : 1
      k.to = !open ? 0 : on < 0 ? 1 : near ? 1.12 : 0; step(k)
      if (near || on < 0) j.to = near ? 1 : 0
      step(j)
      const x = mix(b.x * (0.5 + 0.5 * k.x), go[0], j.x) + e.x * 0.05 * b.z, y = mix(b.y, go[1], j.x) + e.y * 0.03 * b.z + Math.sin(t * (0.6 + b.z * 0.2) + i * 1.9) * 0.012 * f
      bits.current[i]!.style.transform = `translate(-50%, -50%) translate(${(x * H).toFixed(1)}px, ${(y * H).toFixed(1)}px) rotate(${(b.r + Math.sin(t * 0.5 + i) * 7 * f + (1 - k.x) * 50 + j.x * 24).toFixed(1)}deg) scale(${Math.max(0, k.x).toFixed(3)})`
    })
    n.fresh = false
  })

  const visit = (stop: number) => {
    const el = root.current!
    scrollTo(el.getBoundingClientRect().top + scrollY + ((STOPS[stop]! + STOPS[stop + 1]!) / 2) * (el.offsetHeight - innerHeight))
  }
  const when = (i: number) => (i === s || (i === 0 && s === 1) ? 'on' : i < s ? 'past' : 'next')
  const order = () => pour({ id: 'swirl', size: 'm' }, look({ id: 'swirl' }), whole.current)

  return (
    <section
      className="sliced" id="sliced" ref={root} data-s={s} data-seen={seen || undefined} data-calm={calm || undefined} aria-labelledby="sliced-t"
      onPointerMove={(e) => { if (e.pointerType !== 'mouse') return; eye.current.tx = e.clientX / innerWidth - 0.5; eye.current.ty = e.clientY / innerHeight - 0.5 }}
    >
      <div className="sliced-stage panel clip" ref={stage}>
        <div className="sliced-sky" ref={sky} aria-hidden="true" />
        <div className="sliced-straw" ref={straw} aria-hidden="true"><span><i /></span></div>

        <div className="sliced-rig" ref={rig} role="img" aria-label={`${m.name}: an iced latte in a tall glass, sliced into five layers`}>
          <span className="sliced-floor" ref={floor} />
          {LOOSE.map((b, i) => <img key={b.src} className="sliced-bit" ref={(e) => { bits.current[i] = e }} src={`./img/parts/${b.src}.webp`} alt="" draggable={false} loading="lazy" style={{ width: `${(b.s / RATIO) * 100}%`, filter: b.z > 1.2 || b.z < 0.7 ? `blur(${b.z > 1.2 ? 1.6 : 1}px)` : undefined }} />)}
          <div className="sliced-pics">
            {[4, 3, 2, 1, 0].map((i) => <img key={i} ref={(e) => { pics.current[i] = e }} src={`./img/slices/${i}.webp`} alt="" draggable={false} loading="lazy" decoding="async" onClick={() => visit(i + 2)} style={{ ...at(LAYERS[i]!.box), transformOrigin: '50% 45%' }} />)}
            <img className="sliced-whole" ref={whole} src="./img/slices/whole.webp" alt="" draggable={false} loading="lazy" decoding="async" style={at(WHOLE)} />
            <span className="sliced-shine" style={{ ...at(WHOLE), maskImage: 'url(./img/slices/whole.webp)' }} />
            {CUTS.map((y, i) => <span key={y} className="sliced-wire" ref={(e) => { wires.current[i] = e }} style={{ top: `${y * 100}%` }} />)}
          </div>
          {layer >= 0 && <span className="sliced-tag" key={layer} ref={tag} data-side={LAYERS[layer]!.side > 0 ? 'l' : 'r'}><b className="num">{LAYERS[layer]!.much}</b></span>}
        </div>

        <ol className="sliced-says">
          <li ref={(e) => { says.current[0] = e }} data-when={when(0)}>
            <h2 id="sliced-t" className="cut"><Cut>Sliced.</Cut></h2>
            <p>A {m.name}, cut open so you can see what you’re paying for.</p>
          </li>
          {LAYERS.map((l, i) => (
            <li key={l.name} ref={(e) => { says.current[i + 1] = e }} data-when={when(i + 2)}>
              <h3 className="cut"><Cut>{l.name}</Cut></h3>
              <p><span className="sr">{l.much}. </span>{l.say}</p>
            </li>
          ))}
          <li ref={(e) => { says.current[6] = e }} data-when={when(7)}>
            <h3 className="cut"><Cut>{m.name}</Cut></h3>
            <p>That is all of it: ice, milk, two shots and a little patience.</p>
            <div className="sliced-buy">
              <button className="btn" onClick={order} onFocus={(e) => { if (s !== 7 && !calm && e.currentTarget.matches(':focus-visible')) visit(7) }}>Add to your cup</button>
              <b className="num">{naira(m.price)}</b>
            </div>
          </li>
        </ol>

        <nav className="sliced-list" aria-label="Layers">
          {LAYERS.map((l, i) => <button key={l.name} aria-current={layer === i ? 'step' : undefined} onClick={() => visit(i + 2)}><span>{l.name}</span><i /></button>)}
        </nav>
      </div>
    </section>
  )
}
