import { gsap, still } from './motion'

const cache = new Map<string, Promise<HTMLImageElement>>()
export function load(src: string): Promise<HTMLImageElement> {
  let p = cache.get(src)
  if (!p) { p = new Promise<HTMLImageElement>((ok, no) => { const im = new Image(); im.decoding = 'async'; im.onload = () => ok(im); im.onerror = () => { cache.delete(src); no(new Error(src)) }; im.src = src }); cache.set(src, p) }
  return p
}
const rgba = (hex: string, a: number) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})` }

/**
 * The fitting-room mirror. The new outfit rises from the floor like cloth drinking dye:
 * everything under the waterline is the new picture, everything above is still the old one,
 * and the line itself is a band of the new colour soaking upwards.
 */
export class Mirror {
  private ctx: CanvasRenderingContext2D
  private now: HTMLImageElement | null = null
  private old: HTMLImageElement | null = null
  private p = 1; private dye = '#2a3bc4'; private t = 0; private tween: gsap.core.Tween | null = null; private job = 0
  constructor(private cv: HTMLCanvasElement) { this.ctx = cv.getContext('2d')! }
  size() {
    const r = this.cv.getBoundingClientRect(); const d = Math.min(3, window.devicePixelRatio || 1); const h = Math.min(1800, Math.round(r.height * d)); const w = Math.round((h * 2) / 3)
    if (w < 2 || (this.cv.width === w && this.cv.height === h)) return
    this.cv.width = w; this.cv.height = h; this.draw()
  }
  /** soak = the full climb with dye; otherwise a quick turn on the spot */
  async wear(src: string, dye: string, soak: boolean): Promise<boolean> {
    const job = ++this.job; const im = await load(src); if (job !== this.job) return false
    this.tween?.kill()
    if (this.p < 1 && this.now) this.p = 1
    this.old = this.now; this.now = im; this.dye = dye
    if (!this.old || still()) { this.p = 1; this.draw(); return true }
    const o = { p: 0 }; this.p = 0; this.soak = soak
    await new Promise<void>((done) => { this.tween = gsap.to(o, { p: 1, duration: soak ? 1.25 : 0.55, ease: soak ? 'power1.inOut' : 'power2.inOut', onUpdate: () => { this.p = o.p; this.t += 0.09; this.draw() }, onComplete: done, onInterrupt: done }) })
    return true
  }
  private soak = true
  private line(x: number, y: number, w: number, h: number) { const u = (x / w) * Math.PI * 2; return y + Math.sin(u * 1.6 + this.t * 1.7) * h * 0.011 + Math.sin(u * 3.7 - this.t * 2.3) * h * 0.006 }
  private half(im: HTMLImageElement, y: number, under: boolean) {
    const { ctx, cv } = this; const w = cv.width; const h = cv.height
    ctx.save(); ctx.beginPath(); ctx.moveTo(0, under ? h : 0); for (let x = 0; x <= w; x += 8) ctx.lineTo(x, this.line(x, y, w, h)); ctx.lineTo(w, under ? h : 0); ctx.closePath(); ctx.clip()
    ctx.drawImage(im, 0, 0, w, h); ctx.restore()
  }
  draw() {
    const { ctx, cv, now, old, p } = this; const w = cv.width; const h = cv.height
    ctx.clearRect(0, 0, w, h); if (!now) return
    if (!old || p >= 1) { ctx.drawImage(now, 0, 0, w, h); return }
    if (!this.soak) { ctx.globalAlpha = 1; ctx.drawImage(p < 0.5 ? old : now, 0, 0, w, h); ctx.globalAlpha = p < 0.5 ? p * 2 : (1 - p) * 2; ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = rgba(this.dye, 0.0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = p < 0.5 ? p * 2 : 1; if (p < 0.5) ctx.drawImage(now, 0, 0, w, h); ctx.globalAlpha = 1; return }
    const y = h * (1.03 - 1.08 * p)
    this.half(old, y, false); this.half(now, y, true)
    // the band of dye, painted only where there is cloth; it lets go before it reaches the face
    const up = h * 0.055; const down = h * 0.15; const a = Math.max(0, Math.min(1, (y / h - 0.15) / 0.1)) * Math.min(1, p * 9)
    if (a <= 0) return
    const g = ctx.createLinearGradient(0, -up, 0, down)
    g.addColorStop(0, rgba(this.dye, 0)); g.addColorStop(up / (up + down) - 0.02, rgba(this.dye, 0.62 * a)); g.addColorStop(up / (up + down), rgba(this.dye, 0.96 * a)); g.addColorStop(0.55, rgba(this.dye, 0.42 * a)); g.addColorStop(1, rgba(this.dye, 0))
    ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = g
    for (let x = 0; x < w; x += 4) { ctx.setTransform(1, 0, 0, 1, x, this.line(x, y, w, h)); ctx.fillRect(0, -up, 4, up + down) }
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.beginPath(); for (let x = 0; x <= w; x += 8) ctx.lineTo(x, this.line(x, y, w, h)); ctx.strokeStyle = `rgba(255,255,255,${0.55 * a})`; ctx.lineWidth = Math.max(1.5, h * 0.0022); ctx.stroke()
    ctx.globalCompositeOperation = 'source-over'
  }
  stop() { this.job++; this.tween?.kill() }
}
