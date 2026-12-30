/**
 * Scrolling to the bottom pours the milk. A real hand tips a real jug into the l, the letters are joined up so they all fill to the
 * same height, and once the word is full the arm swings aside. Tap a letter: it is an instrument too.
 */
import { useEffect, useRef } from 'react'
import { MAKER, SHOP } from '../config'
import { WORD } from '../data/brand'
import { BRANCHES } from '../data/places'
import { clock } from '../lib/order'
import { clamp, reduced, useFrame } from '../lib/motion'
import { go } from '../lib/route'
import { bubble, sfx } from '../lib/sound'
import { Spring } from '../lib/spring'
import { Water } from '../lib/water'
import { wordPath } from '../components/Brand'
import '../styles/footer.css'

const LINKS = [['menu', 'Menu'], ['strings', 'Build your own'], ['shades', 'Pick a shade'], ['night', 'The Night Shift'], ['stay', 'Book a table'], ['find', 'Where we deliver']] as const
const [X, Y, W, H] = WORD.box
const BASE = Y + H
/** The middle of the tall l, and how fast the word fills: about two and a half seconds from empty. */
const SPOUT = 120.5, RATE = 0.4

export function Footer() {
  const root = useRef<HTMLElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const hand = useRef<HTMLDivElement>(null)
  const top = useRef<SVGPathElement>(null)
  const back = useRef<SVGPathElement>(null)
  const jet = useRef<SVGPathElement>(null)
  const free = useRef<SVGCircleElement>(null)
  const sim = useRef({ w: new Water(60), level: 0, on: false, tip: 0, tail: 0, arm: new Spring(2.7, 34, 10.5), tilt: new Spring(9, 80, 11), cut: new Spring(77.6, 160, 24), rises: [] as { x: number; y: number; r: number; el: SVGCircleElement }[] })

  useFrame(root, (dt, t) => {
    const s = sim.current, calm = reduced(), box = svg.current!.getBoundingClientRect(), jug = hand.current!.offsetHeight
    const px = box.width / (W + 1) // screen pixels in one unit of the word
    if (!px) return
    // Full once the whole word is on screen. It empties while nobody is looking.
    const want = clamp((innerHeight - box.top - box.height * 0.42) / (box.height * 0.5))
    if (box.top > innerHeight + 40) { s.level = 0; s.on = false; s.tip = s.tail = 0; s.arm.jump(2.7) }
    const on = want - s.level > (s.on ? 0.004 : 0.03) && s.arm.x < 0.3
    if (on && !s.on && !calm) sfx.pour(clamp((want - s.level) / RATE, 0.3, 2.4))
    s.on = on
    if (on) { s.tail = 0; if (s.cut.x > 92 && s.arm.x < 0.06) s.tip = Math.min(1, s.tip + dt * 3.4) } else if (s.tip) { s.tail += dt * 3.4; if (s.tail >= 1) s.tip = s.tail = 0 }
    if (on && s.tip === 1) s.level = Math.min(want, s.level + dt * RATE)
    if (calm) { s.level = 0.8; s.tip = 1; s.tail = 0 }

    // 0 over the l, 1 resting to the right with the word full, 2.7 out of sight
    s.arm.to = calm ? 0 : s.level > 0.995 ? 1 : box.top < innerHeight * 0.9 ? 0 : 2.7
    s.tilt.to = calm || on ? 0 : 8; s.cut.to = calm || on ? 101 : 77.6
    for (const q of [s.arm, s.tilt, s.cut]) calm ? q.jump() : q.step(dt)
    hand.current!.style.transform = `translate(${(s.arm.x * box.width * 0.36).toFixed(1)}px, ${(s.tilt.x * -0.007 * jug + (calm ? 0 : Math.sin(t * 1.7) * 1.2)).toFixed(1)}px) rotate(${(s.tilt.x + (calm ? 0 : Math.sin(t * 1.2) * 0.35)).toFixed(3)}deg)`
    hand.current!.style.setProperty('--cut', `${s.cut.x.toFixed(1)}%`)

    const y = BASE - 3 - s.level * (H + 3)
    if (!calm) { if (on && s.tip === 1) s.w.poke((SPOUT - X) / W, (Math.random() - 0.35) * 120, 0.018); s.w.step(dt) }
    const wave = (k: number, d: number) => {
      let p = ''
      for (let i = 0; i <= 60; i++) p += `${i ? 'L' : 'M'}${(X + (W * i) / 60).toFixed(1)} ${(y - d + clamp(s.w.at(i / 60) * 0.3 * k, -16, 16) + (calm ? 0 : Math.sin(i * 0.32 + t * 1.4 * k) * 1.500)).toFixed(2)}`
      return `${p}L${X + W} ${BASE + 9}L${X} ${BASE + 9}Z`
    }
    top.current!.setAttribute('d', wave(1, 0))
    back.current!.setAttribute('d', wave(-0.8, 4))

    // The drawn stream takes over where the photographed one leaves off, thins as it falls, and breaks away from the top when it stops.
    const from = Y + (jug - (box.top - svg.current!.parentElement!.getBoundingClientRect().top)) / px - 3, fall = Math.min(y + 5, 97) - from
    const a = from + fall * s.tail * s.tail, b = from + fall * s.tip * s.tip, w0 = ((0.0095 * jug) / px) * (1 - s.tail * 0.5), w1 = w0 * 0.62
    const sway = (k: number) => Math.sin(t * 7 + k * 5) * 0.28 * w0 * k
    if (s.tip && b > a + 2) {
      const n = 10
      let l = '', r = ''
      for (let i = 0; i <= n; i++) { const k = i / n, yy = a + (b - a) * k, w = w0 + (w1 - w0) * k + Math.sin(k * 21 - t * 16) * 0.1 * w0; l += `${i ? 'L' : 'M'}${(SPOUT + sway(k) - w).toFixed(2)} ${yy.toFixed(1)}`; r = `L${(SPOUT + sway(k) + w).toFixed(2)} ${yy.toFixed(1)}${r}` }
      jet.current!.setAttribute('d', `${l}${r}Z`)
    } else jet.current!.setAttribute('d', '')

    free.current!.style.transform = `translate(${Math.sin(t * 0.9) * 2.4}px, ${Math.sin(t * 1.3) * 4 - s.level * 3}px)`
    for (const b of s.rises) {
      b.y -= dt * (26 + b.r * 5)
      b.el.setAttribute('cx', (b.x + Math.sin(t * 4 + b.r) * 1.6).toFixed(1)); b.el.setAttribute('cy', b.y.toFixed(1))
      b.el.setAttribute('opacity', b.y > y + b.r ? '0.9' : '0')
    }
  })
  useEffect(() => {
    sim.current.rises = [...svg.current!.querySelectorAll<SVGCircleElement>('.foot-fizz circle')].map((el, i) => ({ el, x: X + 20 + ((i * 97) % 420), y: -200, r: Number(el.getAttribute('r')) }))
  }, [])

  const at = (e: React.PointerEvent) => { const b = svg.current!.getBoundingClientRect(); return clamp((e.clientX - b.left) / b.width) }
  const play = (e: React.PointerEvent) => {
    const p = at(e), s = sim.current
    s.w.poke(p, 420, 0.05)
    bubble([196, 262, 330, 392, 523, 659][Math.min(5, Math.floor(p * 6))]!, { rise: 1.9, len: 0.24, gain: 0.34, pan: p * 1.4 - 0.7 })
    s.rises.forEach((b, i) => { if (b.y < -60 || i % 3 === 0) { b.x = X + p * W + (i % 5 - 2) * 5; b.y = BASE - 40 - i * 5 } })
  }

  return (
    <footer className="foot panel clip" ref={root}>
      <div className="foot-top">
        <div className="foot-say">
          <p className="big">That’s the last drop.</p>
          <button className="btn white" onClick={() => go('menu')}>Go round again</button>
        </div>
        <nav aria-label="Footer"><ul>{LINKS.map(([to, name]) => <li key={to}><a href={`#${to}`} onClick={(e) => { e.preventDefault(); go(to) }}>{name}</a></li>)}</ul></nav>
        <ul className="foot-shops">{BRANCHES.map((b) => <li key={b.id}><b>{b.name}</b> {b.street}</li>)}</ul>
        <div className="foot-hours">
          <p><b>Every day</b> {clock(SHOP.hours.open * 60)} to {clock(SHOP.hours.close * 60)}</p>
          <p><b>Night bar</b> {clock(SHOP.night.open * 60)} to {clock(SHOP.night.close * 60)}</p>
          <p className="foot-maker">{SHOP.name} is a concept store, designed and built by {MAKER.name}. <a href={MAKER.url} target="_blank" rel="noreferrer">Get a website like this one</a></p>
        </div>
      </div>
      <div className="foot-sign">
        <div className="foot-hand" ref={hand} aria-hidden="true">
          <img src="./img/scene/jug.webp" alt="" draggable={false} loading="lazy" /><i style={{ backgroundImage: 'url(./img/scene/sleeve.webp)' }} />
        </div>
        <svg className="foot-word" ref={svg} viewBox={`${X} ${Y} ${W + 1} ${H + 1}`} role="img" aria-label={SHOP.name} onPointerDown={play} onPointerMove={(e) => { if (!reduced()) sim.current.w.poke(at(e), clamp(e.movementY * 5 + Math.abs(e.movementX) * 2, -40, 40), 0.04) }}>
          <defs>
            <clipPath id="foot-clip"><path d={wordPath} clipRule="evenodd" /></clipPath>
            <linearGradient id="foot-stream"><stop offset="0" stopColor="#fffaf4" /><stop offset="0.55" stopColor="#efe4da" /><stop offset="1" stopColor="#c9b9ac" /></linearGradient>
          </defs>
          <path className="foot-empty" d={wordPath} fillRule="evenodd" />
          <path className="foot-jet" ref={jet} fill="url(#foot-stream)" />
          <g clipPath="url(#foot-clip)">
            <path className="foot-back" ref={back} /><path className="foot-milk" ref={top} />
            <g className="foot-fizz">{[3, 2, 4, 2.500, 3.500, 1.800, 2.800, 4.500, 2.200].map((r, i) => <circle key={i} r={r} cy={-200} />)}</g>
          </g>
          <circle className="foot-free" ref={free} cx={WORD.bubble[0]} cy={WORD.bubble[1]} r={WORD.bubble[2]} />
        </svg>
      </div>
      <p className="foot-credit">Photographs from Unsplash. Orders and bookings stay in your browser.</p>
    </footer>
  )
}
