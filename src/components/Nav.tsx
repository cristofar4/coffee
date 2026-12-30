/**
 * The navbar is the cup you are filling.
 *
 * A milk-coloured pill holds coffee. The level is how close the order is to free delivery, the colour is a mix of
 * everything in it, and the drinks you add float on top. Every label is drawn twice, dark for the milk and light for the
 * coffee, so words change colour exactly where the surface cuts them. Tap the cup and it stretches into a tall glass.
 */
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { SHOP } from '../config'
import { count, fullness, stage, subtotal, type Line } from '../lib/order'
import { naira } from '../lib/money'
import { set, useStore } from '../lib/store'
import { nav } from '../lib/cup'
import { clamp, finePointer, mix, reduced, useMedia } from '../lib/motion'
import { shell } from '../lib/shell'
import { Spring } from '../lib/spring'
import { Water } from '../lib/water'
import { liquidColor } from '../lib/liquid'
import { bubble, sfx } from '../lib/sound'
import { go } from '../lib/route'
import { look } from '../lib/look'
import { Icon } from './Icon'
import { Wordmark } from './Brand'
import { CupPanel } from './CupPanel'
import { MenuPanel } from './MenuPanel'
import { clearOfWords, floats, LEVEL, LINKS, menuLevel, slotWidth, STEP } from './level'
import '../styles/nav.css'

const WALL = 5
const THUMB = 42
interface Thumb { key: string; x: Spring; y: number; vy: number; wet: boolean; el: HTMLElement | null; spin: number }

export function Nav() {
  const phone = useMedia('(max-width: 859px)')
  const lines = useStore((s) => s.lines)
  const panel = useStore((s) => s.panel)
  const sound = useStore((s) => s.sound)
  const orders = useStore((s) => s.orders)
  const wrap = useRef<HTMLDivElement>(null)
  const path = useRef<SVGPathElement>(null)
  const crema = useRef<SVGPathElement>(null)
  const base = useRef<HTMLDivElement>(null)
  const chamber = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const over = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const thumbs = useRef(new Map<string, Thumb>())
  const engine = useRef<Engine | null>(null)
  const [shown, setShown] = useState<'bar' | 'cup' | 'menu'>('bar')
  const total = subtotal(lines)
  const live = orders.find((o) => o.way !== 'table' && stage(o, Date.now()).p < 1)
  const [room, setRoom] = useState(Infinity)
  const step = phone ? STEP.phone : STEP.wide
  const shownDrinks = floats(lines.length, room, step)
  const floating = lines.slice(lines.length - shownDrinks)

  // Keep the panel mounted while the glass shrinks back into a bar.
  useEffect(() => {
    if (panel !== 'bar') { setShown(panel); return }
    const id = setTimeout(() => setShown('bar'), reduced() ? 0 : 260)
    return () => clearTimeout(id)
  }, [panel])

  useLayoutEffect(() => {
    const e = new Engine({ wrap, path, crema, base, chamber, over, bar, ring }, thumbs.current)
    engine.current = e
    nav.current = e
    return () => { e.stop(); nav.current = null }
  }, [])
  useLayoutEffect(() => { engine.current?.setMode(panel, phone) }, [panel, phone])
  useLayoutEffect(() => { engine.current?.setCup(lines, shownDrinks, step) }, [lines, shownDrinks, step])

  // What the buttons leave over on this screen is for the drinks.
  useLayoutEffect(() => {
    const fit = () => {
      const kids = [...(bar.current?.children ?? [])] as HTMLElement[]
      const taken = kids.reduce((w, e) => w + (e.classList.contains('bar-slot') ? 0 : e.offsetWidth + 4), 0)
      setRoom(document.documentElement.clientWidth - 24 - (phone ? 12 : 34) - 4 - taken)
    }
    fit()
    void document.fonts?.ready.then(fit)
    addEventListener('resize', fit)
    return () => removeEventListener('resize', fit)
  }, [phone, total, live?.no, lines.length > 0])

  // Escape and clicks outside close the glass; focus goes in and comes back.
  useEffect(() => {
    if (panel === 'bar') return
    const back = document.activeElement as HTMLElement | null
    const first = () => wrap.current?.querySelector<HTMLElement>('.glass:not([inert]) [data-first]')?.focus({ preventScroll: true })
    const id = setTimeout(first, 60)
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') set({ panel: 'bar' }) }
    const out = (e: PointerEvent) => { if (!wrap.current?.contains(e.target as Node)) set({ panel: 'bar' }) }
    addEventListener('keydown', key)
    document.addEventListener('pointerdown', out)
    return () => {
      clearTimeout(id)
      removeEventListener('keydown', key)
      document.removeEventListener('pointerdown', out)
      if (back?.isConnected) back.focus({ preventScroll: true })
    }
  }, [panel])

  const props = { lines, total, sound, phone, live: live?.no, slot: slotWidth(shownDrinks, lines.length - shownDrinks, step), more: lines.length - shownDrinks }

  return (
    <header className="nav" data-phone={phone || undefined} data-open={panel !== 'bar' || undefined}>
      <div className="nav-dim" />
      <div className="cup" ref={wrap} data-mode={panel}>
        <svg className="cup-shell" aria-hidden="true"><path ref={path} /></svg>
        <div className="cup-base" ref={base}>
          <Bar {...props} inner={bar} />
          {shown === 'cup' && <CupPanel />}
          {shown === 'menu' && <MenuPanel />}
        </div>
        <div className="cup-chamber" ref={chamber}>
          <div className="liq liq-back" data-liquid />
          <svg className="cup-crema" aria-hidden="true"><path ref={crema} /></svg>
          <div className="cup-ghost" data-liquid aria-hidden="true" inert>
            <div className="cup-ghost-in" data-ghost>
              <Bar {...props} />
              {shown === 'cup' && <CupPanel ghost />}
              {shown === 'menu' && <MenuPanel ghost />}
            </div>
          </div>
        </div>
        <div className="cup-thumbs" aria-hidden="true">
          {floating.map((l) => <Floater key={l.key} line={l} thumbs={thumbs.current} />)}
        </div>
        <div className="cup-chamber over" ref={over}><div className="liq liq-front" data-liquid /></div>
        <div className="cup-ring" ref={ring} />
      </div>
      <p className="sr" aria-live="polite">{lines.length ? `${count(lines)} in your cup, ${naira(total)}` : ''}</p>
    </header>
  )
}

interface BarProps { lines: Line[]; total: number; sound: boolean; phone: boolean; live?: string; slot: number; more: number; inner?: RefObject<HTMLDivElement | null> }

function Bar({ lines, total, sound, phone, live, slot, more, inner }: BarProps) {
  const n = count(lines)
  return (
    <div className="bar" ref={inner}>
      {phone ? (
        <button className="bar-btn" onClick={() => set({ panel: 'menu' })} aria-haspopup="dialog" aria-label="Menu"><Icon name="menu" />{!(live && n > 0) && ' Menu'}</button>
      ) : (
        <>
          <a className="bar-logo" href="#top" onClick={(e) => { e.preventDefault(); go('top') }}><Wordmark /></a>
          <nav aria-label="Main">
            {LINKS.map((l) => <a key={l.to} href={`#${l.to}`} onClick={(e) => { e.preventDefault(); go(l.to) }} data-splash>{l.name}</a>)}
          </nav>
        </>
      )}
      <span className="bar-slot" style={{ width: slot }}>{slot > 0 && more > 0 && <span className="bar-more num">+{more}</span>}</span>
      {live && <a className="bar-live" href={`#order-${live.toLowerCase()}`}><span className="bar-dot" />{phone ? 'Track' : <span>Track<span className="bar-long"> my order</span></span>}</a>}
      {!phone && (
        <button className="bar-icon" onClick={() => { set({ sound: !sound }); if (!sound) sfx.pop(3) }} aria-label={sound ? 'Turn bubble sounds off' : 'Turn bubble sounds on'}>
          <Icon name={sound ? 'sound' : 'mute'} />
        </button>
      )}
      <button className="bar-cup" onClick={() => { set({ panel: 'cup' }); bubble(330, { rise: 1.7, len: 0.13, gain: 0.2 }) }} aria-haspopup="dialog" aria-label={n ? `Open your cup, ${n} inside, ${naira(total)}` : 'Open your cup, it is empty'}>
        {n ? <span className="num">{naira(total)}</span> : 'Your cup'}
      </button>
    </div>
  )
}

function Floater({ line, thumbs }: { line: Line; thumbs: Map<string, Thumb> }) {
  const { src, tint, cutout } = look(line)
  return (
    <span
      className="floater" style={{ background: tint }} data-cut={cutout || undefined}
      ref={(el) => { const t = thumbs.get(line.key); if (t) t.el = el; else if (el) thumbs.set(line.key, { key: line.key, x: new Spring(0, 120, 13), y: -999, vy: 0, wet: false, el, spin: Math.random() * 6 }) }}
    >
      <img src={src} alt="" draggable={false} />
      {line.qty > 1 && <b className="num">{line.qty}</b>}
    </span>
  )
}

// ------------------------------------------------------------------ the physics
interface Els {
  wrap: RefObject<HTMLDivElement | null>; path: RefObject<SVGPathElement | null>; crema: RefObject<SVGPathElement | null>
  base: RefObject<HTMLDivElement | null>; chamber: RefObject<HTMLDivElement | null>; over: RefObject<HTMLDivElement | null>; bar: RefObject<HTMLDivElement | null>; ring: RefObject<HTMLDivElement | null>
}

class Engine {
  private w = new Spring(560, 150, 15)
  private h = new Spring(64, 170, 19)
  private r = new Spring(32, 170, 22)
  private y = new Spring(9, 190, 16)
  private waist = new Spring(400, 210, 26)
  private fill = new Spring(0, 34, 7.5)
  private lift = new Spring(0, 90, 18)
  readonly water = new Water(44)
  private mode: 'bar' | 'cup' | 'menu' = 'bar'
  private phone = false
  private joined = true
  private lines: Line[] = []
  /** The drinks that fit in the bar, and how far apart they float. */
  private afloat: Line[] = []
  private gap = STEP.wide
  private open = 0
  private liquid: HTMLElement[] = []
  private drawn = ''
  private barW = 560
  private raf = 0
  private last = 0
  private scroll = 0
  private off: (() => void)[] = []
  private ro: ResizeObserver
  /** A drink that has just flown in, waiting for React to give it a body. */
  private incoming: { x: number; y: number; vy: number } | null = null
  private quiet = reduced()
  private seen = ''

  constructor(private els: Els, private thumbs: Map<string, Thumb>) {
    this.ro = new ResizeObserver(() => this.measure())
    if (els.bar.current) this.ro.observe(els.bar.current)
    const on = <K extends keyof WindowEventMap>(k: K, f: (e: WindowEventMap[K]) => void, o?: AddEventListenerOptions) => {
      addEventListener(k, f, o)
      this.off.push(() => removeEventListener(k, f, o))
    }
    on('resize', () => this.measure(), { passive: true })
    on('scroll', () => {
      const dy = scrollY - this.scroll
      this.scroll = scrollY
      if (!this.quiet && this.mode === 'bar') this.water.slosh(clamp(dy, -60, 60) * 0.55, 48)
    }, { passive: true })
    // No tilt sensor here on purpose: held upright, a phone reports its sideways lean as noise, and the coffee never lies still.
    const el = els.wrap.current
    if (el) {
      const move = (e: PointerEvent) => {
        if (this.quiet || !finePointer()) return
        const b = el.getBoundingClientRect()
        this.water.poke((e.clientX - b.left) / b.width, clamp(e.movementX, -14, 14) * 1.6 + clamp(e.movementY, -14, 14) * 1.2, 0.035)
      }
      const ring = (e: FocusEvent) => this.focus(e.target as HTMLElement)
      const hide = () => this.els.ring.current?.removeAttribute('data-on')
      el.addEventListener('pointermove', move)
      el.addEventListener('focusin', ring)
      el.addEventListener('focusout', hide)
      this.off.push(() => { el.removeEventListener('pointermove', move); el.removeEventListener('focusin', ring); el.removeEventListener('focusout', hide) })
    }
    this.liquid = [...(el?.querySelectorAll<HTMLElement>('.cup-chamber > [data-liquid]') ?? [])]
    this.scroll = scrollY
    this.joined = scrollY < 60
    this.measure()
    this.w.jump(); this.h.jump(); this.r.jump(); this.y.jump(); this.waist.jump()
    this.raf = requestAnimationFrame(this.tick)
  }

  stop() { cancelAnimationFrame(this.raf); this.ro.disconnect(); this.off.forEach((f) => f()) }

  setMode(mode: 'bar' | 'cup' | 'menu', phone: boolean) {
    if (mode !== this.mode && !this.quiet) this.water.slosh(mode === 'bar' ? -40 : 60)
    if (mode !== this.mode) this.open = 0
    this.mode = mode
    this.phone = phone
    this.settle()
    this.measure()
  }

  setCup(lines: Line[], shown: number, gap: number) {
    this.lines = lines
    this.afloat = lines.slice(lines.length - shown)
    this.gap = gap
    this.settle()
    this.els.wrap.current?.style.setProperty('--liquid', liquidColor(lines))
    this.els.wrap.current?.toggleAttribute('data-full', subtotal(lines) >= SHOP.freeDeliveryAt)
    for (const key of this.thumbs.keys()) if (!lines.some((l) => l.key === key)) this.thumbs.delete(key)
  }
  /** Exact in the open cup, clear of the words in the bar and in the menu. */
  private settle() {
    const level = LEVEL.empty + LEVEL.room * fullness(this.lines)
    this.fill.to = this.mode === 'bar' ? clearOfWords(level) : this.mode === 'menu' ? menuLevel(this.lines.length) : level
    if (this.quiet) this.fill.jump()
  }

  rect() { return this.els.wrap.current?.getBoundingClientRect() ?? new DOMRect() }
  mouth() {
    const b = this.rect()
    const slot = this.els.bar.current?.querySelector('.bar-slot') as HTMLElement | null
    const x = slot ? b.left + slot.getBoundingClientRect().right - b.left + (this.lines.length ? 0 : 8) : b.left + b.width / 2
    return { x: clamp(x, b.left + 40, b.right - 40), y: b.top + Math.min(b.height / 2, 34) }
  }
  splash(x: number, force = 260) {
    if (this.quiet) return
    const b = this.rect()
    this.water.poke((x - b.left) / b.width, force, 0.055)
  }
  /** The flying drop hands over to a floating one, in the same place and at the same speed. */
  receive(x: number, y: number, vy: number) {
    const b = this.rect()
    this.incoming = { x: x - b.left - WALL, y: y - b.top - WALL, vy }
  }

  private measure() {
    const b = this.els.bar.current
    if (b) this.barW = Math.ceil(b.scrollWidth)
    const vw = document.documentElement.clientWidth
    const vh = innerHeight
    if (this.mode === 'bar') {
      this.w.to = this.phone ? Math.min(Math.max(this.barW, Math.min(vw - 24, 420)), vw - 16) : Math.min(this.barW, vw - 24)
      this.h.to = this.phone ? 62 : 64
      this.r.to = 32
    } else {
      this.w.to = Math.min(this.mode === 'cup' ? 460 : 420, vw - 16)
      this.h.to = Math.min(this.mode === 'cup' ? 760 : 620, vh - (this.phone ? 28 : 40))
      this.r.to = 36
    }
    this.els.wrap.current?.style.setProperty('--panel-w', `${this.w.to}px`)
    this.els.wrap.current?.style.setProperty('--panel-h', `${this.h.to}px`)
    if (this.quiet) { this.w.jump(); this.h.jump(); this.r.jump() }
  }

  private focus(t: HTMLElement) {
    const ring = this.els.ring.current
    const wrap = this.els.wrap.current
    if (!ring || !wrap || !t.matches(':focus-visible')) return
    const place = () => {
      const a = t.getBoundingClientRect(), b = wrap.getBoundingClientRect()
      ring.style.cssText = `left:${a.left - b.left - 4}px;top:${a.top - b.top - 4}px;width:${a.width + 8}px;height:${a.height + 8}px`
    }
    place()
    setTimeout(place, 420)
    ring.setAttribute('data-on', '')
  }

  private tick = (now: number) => {
    this.raf = requestAnimationFrame(this.tick)
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 1 / 60
    this.last = now
    const { wrap, path, crema, chamber } = this.els
    if (!wrap.current || !path.current || !chamber.current) return

    // Joined to the frame at the top of the page, stretching as you scroll, then it lets go.
    const ceiling = Math.max(0, 14 - this.scroll)
    const pull = clamp(this.scroll / 120)
    if (this.joined && (pull >= 1 || this.phone || this.mode !== 'bar')) { this.joined = false; if (!this.phone && !this.quiet) this.water.poke(0.5, 190, 0.16) }
    else if (!this.joined && pull < 0.3 && !this.phone && this.mode === 'bar') { this.joined = true; if (!this.quiet) this.water.poke(0.5, -150, 0.2) }
    const w = this.w.step(dt)
    const h = this.h.step(dt)
    const r = this.r.step(dt)
    this.waist.k = this.joined ? 210 : 420
    this.waist.to = this.joined ? mix(w / 2 + 2, 17, Math.min(1, pull * 1.15) ** 0.75) : -14
    this.y.to = this.phone ? 12 : this.joined ? mix(9, 28, pull) : 14
    this.lift.to = this.joined ? pull * 0.5 : 1
    if (this.quiet) { this.waist.jump(); this.y.jump(); this.lift.jump(); this.fill.jump() }
    const y = this.y.step(dt)
    let waist = this.waist.step(dt)
    if (this.joined && pull < 0.02 && waist > w / 2 - 3) waist = w / 2
    const lift = this.lift.step(dt)
    const fill = clamp(this.fill.step(dt), 0, 0.97)
    // Open, it holds things to read and tap, so it comes to rest and then does not move at all.
    this.open += dt
    const rest = this.mode === 'bar' ? 0 : clamp((this.open - 0.25) / 0.5)
    if (!this.quiet) this.water.step(dt, rest)

    const el = wrap.current
    el.style.width = `${w}px`
    el.style.height = `${h}px`
    el.style.transform = `translate3d(-50%, ${this.phone ? -y : y}px, 0)`
    el.style.setProperty('--r', `${Math.min(r, h / 2)}px`)
    el.style.setProperty('--lift', lift.toFixed(3))
    path.current.setAttribute('d', shell(w, h, r, this.phone ? 0 : y - ceiling, this.phone ? 0 : waist))

    // The surface.
    const iw = w - WALL * 2
    const ih = h - WALL * 2
    const calm = clamp((iw * ih) / 90000, 0.5, 1.7)
    const t = now / 1000
    const lvl = ih * (1 - fill)
    const limit = Math.min(ih * 0.42, 46)
    const surf = (x: number) => {
      const p = x / iw
      const idle = this.quiet ? 0 : (1 - rest) * (Math.sin(p * 7.3 + t * 1.25) * 0.8 + Math.sin(p * 13.1 - t * 1.9) * 0.45) * calm
      return lvl + clamp(this.water.at(p) * calm, -limit, limit) + idle
    }
    let line = ''
    const N = 36
    for (let i = 0; i <= N; i++) line += `${i ? 'L' : 'M'}${((iw * i) / N).toFixed(1)} ${surf((iw * i) / N).toFixed(2)}`
    const clip = `path("${line}L${iw.toFixed(1)} ${(ih + 2).toFixed(1)}L0 ${(ih + 2).toFixed(1)}Z")`
    if (clip !== this.drawn) {
      this.drawn = clip
      for (const c of this.liquid) c.style.clipPath = clip
      crema.current?.setAttribute('d', line)
    }

    // Drinks bob on it.
    const slot = this.els.bar.current?.querySelector('.bar-slot') as HTMLElement | null
    const barLeft = (w - Math.max(this.barW, slot?.parentElement?.offsetWidth ?? 0)) / 2
    let i = 0
    for (const l of this.afloat) {
      const th = this.thumbs.get(l.key)
      if (!th) continue
      const home = Math.max(0, barLeft) + (slot?.offsetLeft ?? 0) + 8 + THUMB / 2 + i++ * this.gap - WALL
      if (th.y === -999) {
        const inc = this.incoming
        this.incoming = null
        th.x.jump(inc ? inc.x : home)
        th.y = inc ? inc.y : -40
        th.vy = inc ? inc.vy : 120
      }
      th.x.to = home
      const x = th.x.step(dt)
      const half = THUMB / 2
      const float = clamp(surf(x) - half * 0.3, 14, ih - half - 1)
      if (this.quiet) th.y = float
      else {
        // Falls through air, then the water pushes back.
        const deep = (th.y - float) / half
        th.vy += (deep > -0.9 ? -deep * 1150 - th.vy * 10 : 1500) * dt
        th.y = clamp(th.y + th.vy * dt, -60, ih - half + 1)
        if (!th.wet && deep > -0.4) { th.wet = true; this.water.poke(x / iw, clamp(th.vy, 120, 620) * 0.75, 0.05) }
      }
      const slope = (surf(x + 9) - surf(x - 9)) / 18
      if (th.el) th.el.style.transform = `translate3d(${(x - half).toFixed(2)}px, ${(th.y - half).toFixed(2)}px, 0) rotate(${(slope * 0.8 + (this.quiet ? 0 : Math.sin(t * 1.1 + th.spin) * 0.07)).toFixed(3)}rad)`
    }

    // A nudge when a drink is added twice.
    const sig = this.lines.map((l) => l.key + l.qty).join()
    if (sig !== this.seen) {
      const old = this.seen
      this.seen = sig
      if (old && !this.quiet) for (const l of this.lines) if (old.includes(l.key) && !old.includes(l.key + l.qty)) { const th = this.thumbs.get(l.key); if (th) th.vy += 260 }
    }
  }
}

