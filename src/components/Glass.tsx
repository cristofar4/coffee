/** The iced coffee photograph, live: stirred, tipped, filled, iced and written on. With floor, it stands on something polished. */
import { forwardRef, useEffect, useImperativeHandle, useRef, type ReactNode } from 'react'
import { img } from '../lib/img'
import { Brew, FLOOR, GLASS, surfaceY, type Pour } from '../lib/brew'
import { reduced } from '../lib/motion'
import { Spring } from '../lib/spring'
import '../styles/vessel.css'

/** Where cubes come to rest: picture, x across the glass, y from the surface, size, turn. The last ones pile up over the rim. */
const CUBES = [
  { p: 'ice1', x: 0.44, y: 0.016, s: 0.46, r: -8 }, { p: 'ice4', x: 0.74, y: 0.02, s: 0.38, r: 14 }, { p: 'ice2', x: 0.22, y: 0.012, s: 0.36, r: 24 },
  { p: 'ice2', x: 0.6, y: -0.05, s: 0.44, r: -30 }, { p: 'ice4', x: 0.31, y: -0.052, s: 0.42, r: -20 }, { p: 'ice1', x: 0.5, y: -0.112, s: 0.44, r: 12 },
] as const

export interface GlassHandle {
  el: HTMLDivElement | null
  /** Draws one frame. */
  frame(dt: number, t: number, v: Pour): void
  /** Stirs things up for a moment. */
  stir(force?: number): void
}

export const Glass = forwardRef<GlassHandle, { cubes?: number; label?: string; floor?: boolean; children?: ReactNode }>(function Glass({ cubes = 0, label, floor, children }, out) {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const ice = useRef<(HTMLImageElement | null)[]>([])
  const brew = useRef<Brew | null>(null)
  const flow = useRef(1.4)
  const rush = useRef(0)
  const fall = useRef(CUBES.map(() => new Spring(-1, 46, 7.5)))
  const want = useRef(cubes)
  want.current = cubes

  useEffect(() => {
    brew.current = new Brew(canvas.current!, () => root.current?.setAttribute('data-live', ''))
  }, [])

  useImperativeHandle(out, () => ({
    get el() { return root.current },
    stir(force = 1) { rush.current = Math.min(1.6, rush.current + force) },
    frame(dt, t, v) {
      const calm = reduced()
      rush.current *= Math.exp(-dt * 1.25)
      const k = rush.current
      flow.current += dt * (calm ? 0 : 0.34 + k * 3.1)
      brew.current?.draw(v, calm ? 0 : t, flow.current, calm ? 0 : 0.05 + Math.min(0.62, k * 0.62))
      const h = root.current!.clientHeight, top = surfaceY(v.level)
      CUBES.forEach((c, i) => {
        const el = ice.current[i], s = fall.current[i]!
        if (!el) return
        s.to = i < want.current ? 0 : -1
        const was = s.x
        if (calm) s.jump()
        else s.step(dt)
        if (was < -0.12 && s.x >= -0.12) rush.current = Math.min(1.6, rush.current + 0.3)
        el.style.opacity = String(Math.max(0, Math.min(1, (s.x + 0.95) * 4)))
        const bob = calm ? 0 : Math.sin(t * 1.3 + i * 1.9) * 0.003
        el.style.transform = `translate(-50%, -62%) translateY(${(top + c.y + s.x * 0.55 + bob + v.tilt * (c.x - 0.5) * 2) * h}px) rotate(${c.r + s.x * 110 + (calm ? 0 : Math.sin(t * 0.8 + i) * 1.6)}deg)`
      })
    },
  }), [])

  return (
    <div className="vessel" ref={root} style={{ aspectRatio: GLASS.ratio }}>
      {[...CUBES].map((_, k) => CUBES.length - 1 - k).map((i) => (
        <img key={i} ref={(e) => { ice.current[i] = e }} className="vessel-ice" src={img(`parts/${CUBES[i]!.p}`)} alt="" draggable={false} style={{ left: `${CUBES[i]!.x * 100}%`, width: `${CUBES[i]!.s * 100}%`, opacity: 0 }} />
      ))}
      <img className="vessel-still" src={img('scene/glass-swirl')} alt="" draggable={false} />
      <canvas ref={canvas} aria-hidden="true" style={floor ? { height: `${FLOOR * 100}%` } : undefined} />
      {label && <span className="vessel-label" style={{ fontSize: `${Math.min(27, 128 / Math.max(3, label.length))}cqw` }}>{label}</span>}
      {children}
    </div>
  )
})
