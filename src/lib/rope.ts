interface Node { x: number; y: number; px: number; py: number }

/** A cord made of points that remember where they were (Verlet). Either end can be pinned. */
export class Rope {
  readonly pts: Node[]
  constructor(x: number, y: number, public length: number, readonly n = 14) {
    this.pts = Array.from({ length: n }, (_, i) => {
      const yy = y + (length * i) / (n - 1)
      return { x, y: yy, px: x, py: yy }
    })
  }
  get end() { return this.pts[this.n - 1]! }

  step(dt: number, top: { x: number; y: number }, hold: { x: number; y: number } | null, gravity = 2600, weight = 1) {
    const h = Math.min(dt, 1 / 40)
    const g = gravity * h * h
    for (let i = 1; i < this.n; i++) {
      const p = this.pts[i]!
      const vx = (p.x - p.px) * 0.985
      const vy = (p.y - p.py) * 0.985
      p.px = p.x
      p.py = p.y
      p.x += vx
      p.y += vy + g * (i === this.n - 1 ? weight : 1)
    }
    const seg = this.length / (this.n - 1)
    for (let k = 0; k < 14; k++) {
      Object.assign(this.pts[0]!, top)
      if (hold) Object.assign(this.end, hold)
      for (let i = 0; i < this.n - 1; i++) {
        const a = this.pts[i]!
        const b = this.pts[i + 1]!
        const dx = b.x - a.x
        const dy = b.y - a.y
        const d = Math.hypot(dx, dy) || 0.001
        const fix = (d - seg) / d
        const wa = i === 0 ? 0 : hold && i + 1 === this.n - 1 ? 1 : 0.5
        const wb = hold && i + 1 === this.n - 1 ? 0 : 1 - wa
        a.x += dx * fix * wa
        a.y += dy * fix * wa
        b.x -= dx * fix * wb
        b.y -= dy * fix * wb
      }
    }
  }
  nudge(force: number) { for (let i = 1; i < this.n; i++) this.pts[i]!.px -= (force * i) / this.n }

  path() {
    const p = this.pts
    let d = `M${p[0]!.x.toFixed(1)} ${p[0]!.y.toFixed(1)}`
    for (let i = 1; i < this.n - 1; i++) {
      const a = p[i]!
      const b = p[i + 1]!
      d += `Q${a.x.toFixed(1)} ${a.y.toFixed(1)} ${((a.x + b.x) / 2).toFixed(1)} ${((a.y + b.y) / 2).toFixed(1)}`
    }
    return d + `L${this.end.x.toFixed(1)} ${this.end.y.toFixed(1)}`
  }
}
