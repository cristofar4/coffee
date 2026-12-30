export interface Pt { x: number; y: number }

/**
 * The skin between two drops that are close enough to touch.
 * Finds where a membrane would leave each circle and joins the points with curves. Empty string when too far apart.
 */
export function neck(a: Pt, ra: number, b: Pt, rb: number, reach = 2.4, v = 0.5, pull = 2.4) {
  const d = Math.hypot(b.x - a.x, b.y - a.y)
  if (!ra || !rb || d > ra + rb * reach || d <= Math.abs(ra - rb)) return ''
  let ua = 0
  let ub = 0
  if (d < ra + rb) {
    ua = Math.acos((ra * ra + d * d - rb * rb) / (2 * ra * d))
    ub = Math.acos((rb * rb + d * d - ra * ra) / (2 * rb * d))
  }
  const dir = Math.atan2(b.y - a.y, b.x - a.x)
  const max = Math.acos((ra - rb) / d)
  const a1 = dir + ua + (max - ua) * v
  const a2 = dir - ua - (max - ua) * v
  const a3 = dir + Math.PI - ub - (Math.PI - ub - max) * v
  const a4 = dir - Math.PI + ub + (Math.PI - ub - max) * v
  const on = (c: Pt, r: number, t: number): Pt => ({ x: c.x + r * Math.cos(t), y: c.y + r * Math.sin(t) })
  const p1 = on(a, ra, a1), p2 = on(a, ra, a2), p3 = on(b, rb, a3), p4 = on(b, rb, a4)
  const k = Math.min(v * pull, Math.hypot(p1.x - p3.x, p1.y - p3.y) / (ra + rb)) * Math.min(1, (d * 2) / (ra + rb))
  const q = Math.PI / 2
  const h1 = on(p1, ra * k, a1 - q), h2 = on(p2, ra * k, a2 + q), h3 = on(p3, rb * k, a3 + q), h4 = on(p4, rb * k, a4 - q)
  const f = (p: Pt) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`
  return `M${f(p1)}C${f(h1)} ${f(h3)} ${f(p3)}A${rb} ${rb} 0 ${d > ra ? 1 : 0} 0 ${f(p4)}C${f(h4)} ${f(h2)} ${f(p2)}Z`
}

export const disc = (c: Pt, r: number) => `M${c.x - r} ${c.y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`
