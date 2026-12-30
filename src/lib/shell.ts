/**
 * Outline of the navbar: a pill that can still be joined to whatever it dripped from.
 * Coordinates are local to the pill, which fills (0,0) to (w,h).
 *
 * gap  distance from the ceiling down to the top of the pill (negative while the pill is still inside the frame)
 * waist  half the width of the neck joining the two; 0 means it has let go
 */
export function shell(w: number, h: number, r: number, gap: number, waist: number) {
  const R = Math.min(r, h / 2, w / 2)
  const f = (n: number) => n.toFixed(2)
  const body = `M${f(R)} 0L${f(w - R)} 0A${f(R)} ${f(R)} 0 0 1 ${f(w)} ${f(R)}L${f(w)} ${f(h - R)}A${f(R)} ${f(R)} 0 0 1 ${f(w - R)} ${f(h)}L${f(R)} ${f(h)}A${f(R)} ${f(R)} 0 0 1 0 ${f(h - R)}L0 ${f(R)}A${f(R)} ${f(R)} 0 0 1 ${f(R)} 0Z`
  if (waist < 1) return body

  const cx = w / 2
  const W = Math.min(waist, cx)
  const small = Math.max(0, Math.min(12, gap * 0.45))
  const xf = cx - W - small
  const dx = xf - R
  // Centre of the little fillet between neck and pill: beside the pill, riding up its shoulder, or sitting on top.
  const yf = xf >= R ? -small : R - Math.sqrt(Math.max(0, (R + small) ** 2 - dx * dx))
  const big = Math.max(0, Math.min(30, yf + gap))
  const a = xf >= R ? Math.PI / 2 : Math.atan2(R - yf, R - xf)
  const tx = xf + small * Math.cos(a)
  const ty = yf + small * Math.sin(a)
  const top = -gap - 1 // one pixel of overlap, so no hairline shows at the join
  const L = cx - W
  const Rr = cx + W
  const flat = xf >= R
  return (
    `M${f(L - big)} ${f(top)}A${f(big)} ${f(big)} 0 0 1 ${f(L)} ${f(top + big)}L${f(L)} ${f(yf)}` +
    `A${f(small)} ${f(small)} 0 0 1 ${f(tx)} ${f(ty)}` + (flat ? `L${f(R)} 0` : '') +
    `A${f(R)} ${f(R)} 0 0 0 0 ${f(R)}L0 ${f(h - R)}A${f(R)} ${f(R)} 0 0 0 ${f(R)} ${f(h)}` +
    `L${f(w - R)} ${f(h)}A${f(R)} ${f(R)} 0 0 0 ${f(w)} ${f(h - R)}L${f(w)} ${f(R)}` +
    `A${f(R)} ${f(R)} 0 0 0 ${flat ? `${f(w - R)} 0L${f(w - tx)} 0` : `${f(w - tx)} ${f(ty)}`}` +
    `A${f(small)} ${f(small)} 0 0 1 ${f(Rr)} ${f(yf)}L${f(Rr)} ${f(top + big)}A${f(big)} ${f(big)} 0 0 1 ${f(Rr + big)} ${f(top)}Z`
  )
}
