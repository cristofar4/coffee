/**
 * Five drinks, five worlds. Changing drink makes the current one squash and burst into what it is made of, a tide of the
 * next colour comes up from the floor, and the new ingredients fall together into the new drink.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { flushSync } from 'react-dom'
import { WORLDS, type World } from '../data/worlds'
import { item } from '../data/drinks'
import { naira } from '../lib/money'
import { img } from '../lib/img'
import { carry, nav, pour } from '../lib/cup'
import { look } from '../lib/look'
import { finePointer, gsap, reduced } from '../lib/motion'
import { sfx } from '../lib/sound'
import { set } from '../lib/store'
import { go } from '../lib/route'
import { Emblem, Wordmark } from '../components/Brand'
import { Icon } from '../components/Icon'
import '../styles/hero.css'

const HOLD = 6200
const N = WORLDS.length
const mod = (n: number) => ((n % N) + N) % N

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const [cur, setCur] = useState(0)
  const [play, setPlay] = useState(() => !reduced())
  const [open, setOpen] = useState(false)
  const [near, setNear] = useState(() => new Set([0]))
  const at = useRef(0)
  const busy = useRef<gsap.core.Timeline | null>(null)
  const seen = useRef(true)
  const drink = item(WORLDS[cur]!.id)
  const v = look({ id: drink.id })

  const part = useCallback((i: number, q: string) => root.current!.querySelectorAll<HTMLElement>(`[data-w="${i}"]${q}`), [])

  // Pictures for the next drink load a beat before they are needed.
  useEffect(() => {
    const id = setTimeout(() => setNear((s) => new Set([...s, mod(cur + 1), mod(cur - 1)])), 1400)
    return () => clearTimeout(id)
  }, [cur])

  const change = useCallback((to: number) => {
    const from = at.current
    if (to === from || !root.current) return
    busy.current?.progress(1)
    // Its pictures have to be on the page before anything can be done with them.
    flushSync(() => { setNear((s) => (s.has(to) ? s : new Set([...s, to]))); setOpen(false) })
    at.current = to
    const A = { back: part(from, '.hero-back'), pic: part(from, ' .hero-drink'), bits: part(from, ' .bit') }
    const B = { back: part(to, '.hero-back'), pic: part(to, ' .hero-drink'), bits: part(to, ' .bit'), front: part(to, '.hero-front') }
    const Afront = part(from, '.hero-front')
    if (reduced()) {
      gsap.set(A.back, { autoAlpha: 0 }); gsap.set(Afront, { autoAlpha: 0 })
      gsap.set(B.back, { autoAlpha: 1, yPercent: 0, zIndex: 1 }); gsap.set(B.front, { autoAlpha: 1 })
      gsap.set(B.pic, { scale: 1, opacity: 1 }); gsap.set(B.bits, { x: 0, y: 0, scale: 1, opacity: 1 })
      setCur(to)
      return
    }
    const box = root.current.getBoundingClientRect()
    const home = (el: HTMLElement, k: number) => ({ x: Number(el.dataset.x) * box.width * 0.5 * (k - 1), y: Number(el.dataset.y) * box.height * 0.5 * (k - 1) })
    const spin = () => gsap.utils.random(-200, 200)

    const tl = gsap.timeline({
      onComplete: () => { gsap.set(A.back, { autoAlpha: 0 }); gsap.set(Afront, { autoAlpha: 0 }); busy.current = null },
    })
    busy.current = tl
    gsap.set(A.back, { zIndex: 1 })
    gsap.set(B.back, { zIndex: 2, autoAlpha: 1, yPercent: 108 })
    gsap.set(B.front, { autoAlpha: 1 })
    gsap.set(B.pic, { scale: 0, opacity: 1, rotation: -14, scaleX: 0, scaleY: 0 })
    B.bits.forEach((b) => gsap.set(b, { ...home(b, 2.3), scale: 1.2, opacity: 0, rotation: spin() }))

    // breathe in
    tl.to(A.pic, { scaleY: 0.84, scaleX: 1.12, duration: 0.2, ease: 'power2.in' }, 0)
    A.bits.forEach((b) => tl.to(b, { ...home(b, 0.35), scale: 0.8, duration: 0.22, ease: 'power2.in' }, 0))
    // burst
    tl.call(() => { sfxIf('burst'); nav.current?.splash(innerWidth / 2, 140) }, [], 0.21)
    tl.to(A.pic, { scaleX: 1.34, scaleY: 1.34, opacity: 0, duration: 0.17, ease: 'power2.out' }, 0.2)
    A.bits.forEach((b) => {
      tl.to(b, { ...home(b, 2.5), scale: 1.5, rotation: spin(), duration: 1.15, ease: 'expo.out' }, 0.22)
      tl.to(b, { opacity: 0, duration: 0.3 }, 0.95)
    })
    // the tide, and the clouds that ride on it
    tl.fromTo(part(to, '.hero-front .hero-clouds'), { yPercent: 125 }, { yPercent: 0, duration: 1.15, ease: 'power2.inOut' }, 0.24)
    tl.to(part(from, '.hero-front .hero-clouds'), { yPercent: 125, duration: 0.6, ease: 'power2.in' }, 0.2)
    tl.to(B.back, { yPercent: 0, duration: 1.05, ease: 'power2.inOut' }, 0.22)
    tl.call(() => setCur(to), [], 0.62)
    tl.fromTo(part(to, '.hero-back .hero-word i'), { yPercent: 70, rotation: () => gsap.utils.random(-9, 9) }, { yPercent: 0, rotation: 0, duration: 1.1, stagger: 0.045, ease: 'elastic.out(1, 0.62)' }, 0.72)
    // fall together
    B.bits.forEach((b, i) => {
      tl.to(b, { opacity: 1, duration: 0.2 }, 0.55 + i * 0.015)
      tl.to(b, { ...home(b, 0.12), scale: 0.7, rotation: 0, duration: 0.62, ease: 'power3.in' }, 0.52 + i * 0.015)
      tl.to(b, { x: 0, y: 0, scale: 1, duration: 1.05, ease: 'elastic.out(0.9, 0.55)' }, 1.17 + i * 0.012)
    })
    tl.to(B.pic, { scaleX: 1, scaleY: 1, rotation: 0, duration: 1.05, ease: 'elastic.out(1, 0.52)' }, 1.12)
    // a hand comes in to pour the milk, and leaves when the drink does
    tl.fromTo(part(to, '.hero-front .hero-arm'), { x: box.width * 0.56, rotation: 16 }, { x: 0, rotation: 0, duration: 1.1, ease: 'power3.out' }, 1.2)
    tl.to(part(from, '.hero-front .hero-arm'), { x: box.width * 0.6, rotation: -14, duration: 0.45, ease: 'power2.in' }, 0)
    set({ world: WORLDS[to]!.id })
  }, [part])

  // First pour.
  useEffect(() => {
    if (reduced() || !root.current) return
    const ctx = gsap.context(() => {
      const box = root.current!.getBoundingClientRect()
      gsap.from('.hero-back[data-w="0"] .hero-word i', { yPercent: 90, opacity: 0, rotation: () => gsap.utils.random(-14, 14), duration: 1.2, stagger: 0.05, ease: 'elastic.out(1, 0.6)', delay: 0.1 })
      gsap.from('.hero-front[data-w="0"] .hero-drink', { scale: 0, rotation: -14, duration: 1.2, ease: 'elastic.out(1, 0.55)', delay: 0.35 })
      gsap.utils.toArray<HTMLElement>('.hero-front[data-w="0"] .bit').forEach((b, i) =>
        gsap.from(b, { x: -Number(b.dataset.x) * box.width * 0.48, y: -Number(b.dataset.y) * box.height * 0.48, scale: 0, rotation: 160, duration: 1.3, ease: 'elastic.out(0.8, 0.6)', delay: 0.5 + i * 0.03 }))
      gsap.from('.hero-say > *, .hero-ticket, .orbit', { y: 26, opacity: 0, duration: 0.8, stagger: 0.07, delay: 0.75 })
    }, root)
    return () => ctx.revert()
  }, [])

  // Plays on its own while it is on screen, until someone takes over.
  useEffect(() => {
    const io = new IntersectionObserver((all) => { const e = all.at(-1); seen.current = !!e?.isIntersecting }, { threshold: 0.45 })
    io.observe(root.current!)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!play || open) return
    const id = setTimeout(function next() {
      if (seen.current && !document.hidden) change(mod(at.current + 1))
      else timer = window.setTimeout(next, 900)
    }, HOLD)
    let timer = 0
    return () => { clearTimeout(id); clearTimeout(timer) }
  }, [play, open, cur, change])

  // Depth: near things move more.
  useEffect(() => {
    const el = root.current
    if (!el || reduced() || !finePointer()) return
    const x = gsap.quickTo(el, '--mx', { duration: 0.9, ease: 'power3' })
    const y = gsap.quickTo(el, '--my', { duration: 0.9, ease: 'power3' })
    const move = (e: PointerEvent) => { x(e.clientX / innerWidth - 0.5); y(e.clientY / innerHeight - 0.5) }
    addEventListener('pointermove', move, { passive: true })
    return () => removeEventListener('pointermove', move)
  }, [])

  // Take it apart and put it back.
  useEffect(() => {
    if (!root.current) return
    if (busy.current) { if (!open) return; busy.current.progress(1) }
    const i = at.current
    const box = root.current.getBoundingClientRect()
    const tall = box.height > box.width
    const d = reduced() ? 0 : 1
    const css = getComputedStyle(root.current), mid = parseFloat(css.getPropertyValue('--mid')) / 100, spread = parseFloat(css.getPropertyValue('--spread')) / 100
    // Phones have no room at the sides, so the labelled pieces take four fixed corners round the cup.
    const corners = [[-0.62, 0.17], [0.62, 0.17], [0.62, 0.4], [-0.62, 0.4]] as const
    let slot = 0
    part(i, ' .bit').forEach((b) => {
      const x = Number(b.dataset.x), y = Number(b.dataset.y)
      const t = b.dataset.at?.split(',').map(Number)
      const c = tall && t ? corners[slot++ % 4]! : null
      const dx = c ? (c[0] - x) * box.width * 0.48 : t ? (t[0]! - x) * box.width * 0.5 : x * box.width * 0.24
      const dy = c || t ? ((c ? c[1] : (mid + 0.5 + t![1]! * (spread + 0.5)) / 2) - mid - y * spread) * box.height : y * box.height * 0.2
      gsap.to(b, open ? { x: dx, y: dy, scale: t ? (tall ? 0.95 : 1.2) : 0.8, opacity: t ? 1 : 0.28, duration: d, ease: 'elastic.out(0.8, 0.7)' } : { x: 0, y: 0, scale: 1, opacity: 1, duration: d, ease: 'elastic.out(0.8, 0.7)' })
    })
    gsap.to(part(i, ' .hero-drink'), { scale: open ? 0.78 : 1, duration: d, ease: 'elastic.out(1, 0.6)' })
    if (open) { sfxIf('burst'); nav.current?.splash(innerWidth / 2, 90) }
  }, [open, part])

  const pick = (i: number) => { setPlay(false); change(i) }
  const w = WORLDS[cur]!

  return (
    <section
      className="hero panel clip" id="top" ref={root} data-world={w.id} data-open={open || undefined} aria-label="Bloop coffee"
      style={{ '--on': w.on, '--from': w.from, '--to': w.to } as CSSProperties}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') pick(mod(at.current + 1)); if (e.key === 'ArrowLeft') pick(mod(at.current - 1)) }}
    >
      {WORLDS.map((x, i) => <Back key={x.id} w={x} i={i} />)}
      {WORLDS.map((x, i) => <Front key={x.id} w={x} i={i} load={near.has(i)} onDrag={(e) => i === cur && carry(e, { id: x.id, size: 'm' }, look({ id: x.id }))} />)}

      <div className="hero-bar"><Wordmark /></div>

      <div className="hero-copy">
        <div className="hero-ticket" aria-live="polite">
          <p className="hero-name">{drink.name} <span className="num">{naira(drink.price)}</span></p>
          <p className="hero-note">{drink.note}</p>
          <button className="hero-in" aria-pressed={open} onClick={() => { setPlay(false); setOpen((o) => !o) }}>
            <Icon name={open ? 'close' : 'drop'} /> {open ? 'Put it back' : 'What’s inside'}
          </button>
        </div>
        <div className="hero-say">
          <h1>Order coffee anywhere in Lagos. It lands in about 25 minutes.</h1>
          <div className="hero-cta">
            <button className="btn hero-add" onClick={() => { const p = part(cur, ' .hero-drink')[0]; pour({ id: drink.id, size: 'm' }, v, p); setPlay(false) }} aria-label={`Add to your cup: ${drink.name}`}>
              <Icon name="plus" /> Add to your cup
            </button>
            <button className="btn ghost" onClick={() => go('menu')}>See the menu</button>
          </div>
        </div>
      </div>

      <div className="orbit" role="group" aria-label="Pick a drink">
        <svg viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0Q500 190 1000 0" /></svg>
        {WORLDS.map((x, i) => {
          const d = mod(i - cur + 2) - 2
          const it = look({ id: x.id })
          return (
            <button key={x.id} className="orbit-ball" data-d={d} style={{ '--d': d, '--tint': it.tint } as CSSProperties} onClick={() => (d ? pick(i) : setPlay((p) => !p))}
              aria-label={d ? `Show ${item(x.id).name}` : play ? 'Pause the drinks' : 'Play the drinks'}>
              <img src={it.src} alt="" />
              {!d && <span className="orbit-play"><Icon name={play && !open ? 'pause' : 'play'} size={22} /></span>}
              {!d && play && !open && <svg className="orbit-ring" viewBox="0 0 80 80" key={cur}><circle cx="40" cy="40" r="37" pathLength={1} style={{ animationDuration: `${HOLD}ms` }} /></svg>}
            </button>
          )
        })}
      </div>
    </section>
  )
}

/** Only makes noise once someone has touched the page; browsers would block it anyway. */
const sfxIf = (k: 'burst') => { if (navigator.userActivation?.hasBeenActive) sfx[k]() }

function Back({ w, i }: { w: World; i: number }) {
  return (
    <div className="hero-back" data-w={i} data-id={w.id} style={{ '--from': w.from, '--to': w.to, '--word': w.wordColor, visibility: i ? 'hidden' : undefined } as CSSProperties} aria-hidden="true">
      {w.id === 'crumble' && <><Emblem className="em-a" /><Emblem className="em-b" /></>}
      {w.id === 'swirl' && <svg className="hero-ribbon" viewBox="0 0 1400 900" preserveAspectRatio="xMidYMid slice"><path d="M-80 250C180 420 560 420 860 330C1120 250 1240 90 1080 -10C960 -84 800 -40 830 90C868 250 1180 300 1500 210M1500 620C1300 560 1180 660 1230 800C1260 880 1330 930 1420 960" /></svg>}
      {w.id === 'velvet' && <svg className="hero-cords" viewBox="0 0 1400 900" preserveAspectRatio="xMidYMid slice">{[120, 260, 430, 980, 1130, 1290].map((x, k) => <path key={x} d={`M${x} -10Q${(x + 700) / 2 + (k % 2 ? 24 : -24)} ${230 + k * 22} ${620 + k * 32} 470`} />)}</svg>}
      <div className="hero-word" style={{ '--em': w.em } as CSSProperties}>{[...w.word].map((c, k) => <i key={k}>{c}</i>)}</div>
      {w.id === 'cloud' && <div className="hero-clouds back" style={{ backgroundImage: `url(${img('scene/clouds-low')})` }} />}
    </div>
  )
}

function Front({ w, i, load, onDrag }: { w: World; i: number; load: boolean; onDrag: (e: React.PointerEvent<HTMLElement>) => void }) {
  const bit = (b: World['bits'][number], k: number) => (
    <span className="bit" key={k} data-x={b.x} data-y={b.y} data-at={b.at?.join()} data-front={b.front || undefined} style={{ '--x': b.x, '--y': b.y, '--s': b.s, '--deep': (b.blur ?? 0) + (b.front ? 4 : 1.5) } as CSSProperties}>
      {load && <img src={img(`parts/${b.p}`)} alt="" draggable={false} data-teal={b.teal || undefined} style={{ '--r': `${b.r}deg`, '--soft-px': b.blur ? `${b.blur}px` : undefined, animationDelay: `${-k * 0.9}s`, animationDuration: `${3.4 + (k % 4) * 0.7}s` } as CSSProperties} />}
      {b.say && <em>{b.say}</em>}
    </span>
  )
  return (
    <div className="hero-front" data-w={i} data-id={w.id} data-over={w.over || undefined} style={{ visibility: i ? 'hidden' : undefined }}>
      <div className="hero-bits" aria-hidden="true">{w.bits.map((b, k) => (b.front ? null : bit(b, k)))}</div>
      <div className="hero-stand">
        <div className="hero-drink" onPointerDown={onDrag} style={{ '--dx': w.dx ?? 0 } as CSSProperties}>
          {load && <img src={img(w.pic)} alt={item(w.id).name} draggable={false} fetchPriority={i ? 'auto' : 'high'} />}
          {load && !w.over && w.id !== 'cloud' && <img className="hero-mirror" src={img(w.pic)} alt="" draggable={false} />}
        </div>
      </div>
      {w.arm && load && <div className="hero-arm" aria-hidden="true"><img src={img('scene/jug')} alt="" draggable={false} /><i style={{ backgroundImage: `url(${img('scene/sleeve')})` }} /></div>}
      {w.id === 'cloud' && <div className="hero-clouds" style={{ backgroundImage: `url(${img('scene/clouds-low')})` }} />}
      <div className="hero-bits" aria-hidden="true">{w.bits.map((b, k) => (b.front ? bit(b, k) : null))}</div>
    </div>
  )
}
