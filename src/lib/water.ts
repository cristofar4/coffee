/** A row of springs that behaves like the surface of a drink. Heights are in pixels, positions run 0 to 1. */
export class Water {
  readonly y: Float32Array
  private readonly v: Float32Array
  tilt = 0
  private tv = 0
  /** Where the surface wants to lean, e.g. when the phone is tipped. */
  lean = 0

  constructor(readonly n = 40, private readonly soft = 1) {
    this.y = new Float32Array(n)
    this.v = new Float32Array(n)
  }

  poke(at: number, force: number, spread = 0.05) {
    for (let i = 0; i < this.n; i++) {
      const d = (i / (this.n - 1) - at) / spread
      this.v[i]! += force * Math.exp(-d * d)
    }
  }
  slosh(force: number) { this.tv += force }

  step(dt: number) {
    let left = Math.min(dt, 0.05)
    while (left > 0) {
      const h = Math.min(left, 1 / 120)
      left -= h
      const { y, v, n } = this
      for (let i = 0; i < n; i++) {
        const a = y[Math.max(0, i - 1)]! + y[Math.min(n - 1, i + 1)]! - 2 * y[i]!
        v[i]! += (-70 * this.soft * y[i]! + 1500 * a - 2.4 * v[i]!) * h
      }
      for (let i = 0; i < n; i++) y[i]! += v[i]! * h
      this.tv += ((this.lean - this.tilt) * 46 * this.soft - this.tv * 2.1) * h
      this.tilt += this.tv * h
    }
  }

  at(x: number) {
    const p = Math.min(this.n - 1.001, Math.max(0, x * (this.n - 1)))
    const i = Math.floor(p)
    return this.y[i]! + (this.y[i + 1]! - this.y[i]!) * (p - i) + this.tilt * (x - 0.5) * 2
  }

  get calm() {
    if (Math.abs(this.tilt - this.lean) + Math.abs(this.tv) > 0.08) return false
    for (let i = 0; i < this.n; i++) if (Math.abs(this.y[i]!) + Math.abs(this.v[i]!) > 0.12) return false
    return true
  }
}
