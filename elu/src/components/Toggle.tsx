import { useEffect, useRef } from 'react'
import { theme, useMode } from '../lib/theme'
import '../styles/toggle.css'

/* ---------- the pixel moon and the pixel sun ---------- */
type Dot = { x: number; y: number; a: number }
const moon: Dot[] = []; const sun: Dot[] = []
for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) {
  if (x * x + y * y > 39) continue
  const bite = (x - 3.2) ** 2 + (y + 2.2) ** 2 < 24
  if (!bite) moon.push({ x, y, a: 1 }); else if ((x + y) % 2 === 0) moon.push({ x, y, a: 0.28 })
}
for (const [x, y] of [[8, -7], [7, -7], [9, -7], [8, -8], [8, -6], [5.5, -9], [9.5, -3]] as const) moon.push({ x, y, a: 0.8 })
for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (Math.abs(x) + Math.abs(y) < 6) sun.push({ x, y, a: 1 })
for (let r = 0; r < 8; r++) { const c = Math.cos((r * Math.PI) / 4); const s = Math.sin((r * Math.PI) / 4); for (const d of r % 2 ? [6.2, 7.4] : [5.6, 6.8, 8]) sun.push({ x: c * d, y: s * d, a: 0.95 }) }
const COUNT = Math.max(moon.length, sun.length)
const rnd = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v) }
const order = Array.from({ length: COUNT }, (_, i) => i).sort((a, b) => rnd(a, 9) - rnd(b, 9))
const DOTS = order.map((_, i) => {
  const m = moon[i % moon.length]!; const s = sun[order[i]! % sun.length]!
  return { m: { ...m, a: i < moon.length ? m.a : 0 }, s: { ...s, a: i < COUNT ? s.a : 0 }, ang: rnd(i, 1) * Math.PI * 2, far: 2.5 + rnd(i, 2) * 5.5 }
})

const H = 84
/** Drag it, press it, or use the arrow keys. The light always travels the same way round. */
export function Toggle({ size = 44 }: { size?: number }) {
  const mode = useMode()
  const root = useRef<HTMLButtonElement>(null); const canvas = useRef<HTMLCanvasElement>(null)
  const k = size / H

  useEffect(() => {
    const el = root.current!; const cv = canvas.current!; const ctx = cv.getContext('2d')!
    const dpr = Math.min(3, window.devicePixelRatio || 1); const side = Math.round(54 * k); cv.width = cv.height = Math.round(side * dpr); cv.style.width = cv.style.height = `${side}px`
    const draw = () => {
      const { t, from } = theme.get()
      const s = from === 'night' ? 0.5 * (1 - t) : 0.5 + 0.5 * t            // where the light is on the rim: 0 bottom, .25 right, .5 top, .75 left
      const a = Math.PI / 2 - s * Math.PI * 2; const mid = Math.sin(t * Math.PI)
      el.style.setProperty('--p', (1 - t).toFixed(4)); el.style.setProperty('--s', s.toFixed(4)); el.style.setProperty('--mid', mid.toFixed(3))
      el.style.setProperty('--gx', `${(50 + 50 * Math.cos(a)).toFixed(1)}%`); el.style.setProperty('--gy', `${(50 + 50 * Math.sin(a)).toFixed(1)}%`)
      const c = cv.width / 2; const u = (cv.width / 21) ; ctx.clearRect(0, 0, cv.width, cv.height)
      const e = t * t * (3 - 2 * t); const g = Math.round(28 + (246 - 28) * t); ctx.fillStyle = `rgb(${g},${g},${Math.min(255, g + 6)})`
      const burst = Math.pow(mid, 0.8)
      for (const d of DOTS) {
        const ang = d.ang + t * 2.2
        const x = d.s.x + (d.m.x - d.s.x) * e + Math.cos(ang) * d.far * burst * 0.75; const y = d.s.y + (d.m.y - d.s.y) * e + Math.sin(ang) * d.far * burst * 0.75
        const al = d.s.a + (d.m.a - d.s.a) * e; if (al < 0.02) continue
        ctx.globalAlpha = al; const q = u * (0.82 - 0.28 * burst); ctx.fillRect(c + x * u - q / 2, c + y * u - q / 2, q, q)
      }
    }
    draw(); return theme.sub(draw)
  }, [k])

  const drag = useRef<{ x: number; t: number; moved: boolean } | null>(null)
  const travel = (163 - 76 - 8) * k
  return (
    <button
      ref={root} type="button" role="switch" aria-checked={mode === 'night'} aria-label="Night dye" title={mode === 'night' ? 'Back to day cloth' : 'Dip the shop in night dye'}
      className="tg" style={{ '--k': k } as React.CSSProperties}
      onPointerDown={(e) => { drag.current = { x: e.clientX, t: theme.get().t, moved: false }; e.currentTarget.setPointerCapture(e.pointerId) }}
      onPointerMove={(e) => { const d = drag.current; if (!d) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 4) d.moved = true; if (d.moved) theme.drag(d.t - dx / travel) }}
      onPointerUp={() => { const d = drag.current; drag.current = null; if (!d) return; if (d.moved) theme.go(theme.get().t > 0.5 ? 'night' : 'day'); else theme.flip() }}
      onPointerCancel={() => { drag.current = null; theme.go(theme.get().t > 0.5 ? 'night' : 'day') }}
      onClick={(e) => { if (e.detail === 0) theme.flip() }}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); theme.go('day') } if (e.key === 'ArrowLeft') { e.preventDefault(); theme.go('night') } }}
    >
      <span className="tg__well" />
      <span className="tg__thumb">
        <span className="tg__halo" />
        <span className="tg__face"><canvas ref={canvas} /></span>
        <svg className="tg__rim" viewBox="0 0 100 100" aria-hidden="true">
          <path className="tg__soft" pathLength={1} d="M50 98H70A28 28 0 0 0 98 70V30A28 28 0 0 0 70 2H30A28 28 0 0 0 2 30V70A28 28 0 0 0 30 98Z" />
          <path className="tg__core" pathLength={1} d="M50 98H70A28 28 0 0 0 98 70V30A28 28 0 0 0 70 2H30A28 28 0 0 0 2 30V70A28 28 0 0 0 30 98Z" />
        </svg>
      </span>
    </button>
  )
}
