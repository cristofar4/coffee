/** Drinks on their way to the navbar: they arc over, a skin of milk reaches out to catch them, and in they go. */
import { useEffect, useRef } from 'react'
import { nav, onDrag, onLaunch, type Flight } from '../lib/cup'
import { cup } from '../lib/store'
import { disc, neck } from '../lib/goo'
import { clamp, reduced } from '../lib/motion'
import { sfx } from '../lib/sound'
import '../styles/drops.css'

const R = 21 // the size a drink floats at in the bar

interface Drop {
  f: Flight; el: HTMLElement
  x: number; y: number; r: number
  x0: number; y0: number; r0: number
  t: number; held: boolean; tx: number; ty: number; vx: number; vy: number
  back?: boolean
}

export function Drops() {
  const layer = useRef<HTMLDivElement>(null)
  const goo = useRef<SVGPathElement>(null)

  useEffect(() => {
    const live = new Set<Drop>()
    let raf = 0
    let last = 0

    const spawn = (f: Flight, held: boolean, at?: { x: number; y: number }) => {
      const el = document.createElement('div')
      el.className = 'drop'
      el.style.setProperty('--c', f.color)
      const pic = document.createElement('img')
      pic.src = f.img
      pic.alt = ''
      if (f.cutout) el.dataset.cut = ''
      el.append(pic)
      layer.current?.append(el)
      const x = at?.x ?? f.from.left + f.from.width / 2
      const y = at?.y ?? f.from.top + f.from.height / 2
      const r = Math.min(58, f.from.width / 2, f.from.height / 2)
      const d: Drop = { f, el, x, y, r, x0: x, y0: y, r0: r, t: 0, held, tx: x, ty: y, vx: 0, vy: 0 }
      live.add(d)
      if (!raf) { last = 0; raf = requestAnimationFrame(tick) }
      return d
    }
    const end = (d: Drop) => { d.el.remove(); live.delete(d) }
    const land = (d: Drop) => {
      nav.current?.receive(d.x, d.y, d.vy)
      cup.add(d.f.line, d.f.qty)
      nav.current?.splash(d.x, 330)
      sfx.add()
      end(d)
    }

    const tick = (now: number) => {
      const dt = last ? Math.min(0.04, (now - last) / 1000) : 1 / 60
      last = now
      const cupBox = nav.current?.rect()
      const mouth = nav.current?.mouth()
      let path = ''
      for (const d of [...live]) {
        if (!mouth || !cupBox) { end(d); continue }
        const px = d.x, py = d.y
        if (d.held || d.back) {
          const [gx, gy] = d.back ? [d.x0, d.y0] : [d.tx, d.ty]
          d.vx += ((gx - d.x) * 260 - d.vx * 24) * dt
          d.vy += ((gy - d.y) * 260 - d.vy * 24) * dt
          d.x += d.vx * dt
          d.y += d.vy * dt
          const near = clamp(1 - dist(d, cupBox) / 150)
          d.r += ((d.back ? 0 : 44 - near * 18) - d.r) * Math.min(1, dt * 14)
          if (d.back && d.r < 3) { end(d); continue }
        } else {
          // A throw: steady sideways, up then down.
          const T = 0.62
          d.t = Math.min(1, d.t + dt / T)
          const e = d.t
          const up = mouth.y > innerHeight / 2 ? 0.16 : 0.1
          const lift = Math.min(150, innerHeight * up) * 4 * e * (1 - e)
          const s = e * e * (3 - 2 * e)
          d.x = d.x0 + (mouth.x - d.x0) * s
          d.y = d.y0 + (mouth.y - d.y0) * (e ** 1.7) - lift * (mouth.y > d.y0 ? 1 : 0.55)
          d.r = d.r0 + (R - d.r0) * Math.min(1, e * 1.5)
          d.vy = clamp((d.y - py) / dt, -500, 900)
          if (e >= 1) { land(d); continue }
        }
        const sp = Math.hypot(d.x - px, d.y - py) / dt
        const st = clamp(sp / 6000, 0, 0.15)
        const a = Math.atan2(d.y - py, d.x - px)
        d.el.style.transform = `translate3d(${d.x - 60}px, ${d.y - 60}px, 0) rotate(${a}rad) scale(${(d.r / 60) * (1 + st)}, ${(d.r / 60) * (1 - st * 0.7)}) rotate(${-a}rad)`
        // The navbar is a pill; treat its nearest end or middle as a drop of the same height.
        const rr = Math.min(cupBox.height, 64) / 2
        const c = { x: clamp(d.x, cupBox.left + rr, cupBox.right - rr), y: d.y < cupBox.top + cupBox.height / 2 ? cupBox.top + rr : cupBox.bottom - rr }
        const skin = d.r * (1 + st) + 4
        path += disc(d, skin) + neck(c, rr, d, skin, 2.7)
        if (dist(d, cupBox) < 90) nav.current?.splash(d.x, d.y < cupBox.top ? -16 : 12)
      }
      goo.current?.setAttribute('d', path)
      raf = live.size ? requestAnimationFrame(tick) : 0
    }

    onLaunch((f) => {
      if (reduced()) { cup.add(f.line, f.qty); sfx.add(); return }
      spawn(f, false)
    })
    onDrag((f, e) => {
      if (reduced()) return
      const d = spawn(f, true, { x: e.clientX, y: e.clientY })
      d.r = 14
      sfx.pop(2)
      document.documentElement.classList.add('dragging')
      const move = (m: PointerEvent) => { d.tx = m.clientX; d.ty = m.clientY }
      const drop = (m: PointerEvent | null) => {
        removeEventListener('pointermove', move)
        removeEventListener('pointerup', drop)
        removeEventListener('pointercancel', cancel)
        document.documentElement.classList.remove('dragging')
        d.held = false
        const box = nav.current?.rect()
        if (m && box && dist({ x: m.clientX, y: m.clientY }, box) < 74) { d.x0 = d.x; d.y0 = d.y; d.r0 = d.r; d.t = 0.35 }
        else { d.back = true; sfx.remove() }
      }
      const cancel = () => drop(null)
      addEventListener('pointermove', move)
      addEventListener('pointerup', drop)
      addEventListener('pointercancel', cancel)
    })
    return () => { onLaunch(null); onDrag(null); cancelAnimationFrame(raf); live.forEach(end) }
  }, [])

  return (
    <>
      <svg className="goo" aria-hidden="true"><path ref={goo} /></svg>
      <div className="drops" ref={layer} aria-hidden="true" />
    </>
  )
}

const dist = (p: { x: number; y: number }, b: DOMRect) => Math.hypot(Math.max(b.left - p.x, 0, p.x - b.right), Math.max(b.top - p.y, 0, p.y - b.bottom))
