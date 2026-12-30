/** One number that chases a target like something on a rubber band. */
export class Spring {
  v = 0
  to: number
  constructor(public x: number, public k = 170, public c = 17) { this.to = x }
  step(dt: number) {
    // A single NaN would otherwise stick for the rest of the visit.
    if (!Number.isFinite(this.to)) this.to = Number.isFinite(this.x) ? this.x : 0
    if (!Number.isFinite(this.x + this.v)) { this.x = this.to; this.v = 0 }
    let left = Math.min(dt, 0.05)
    while (left > 0) {
      const h = Math.min(left, 1 / 120)
      left -= h
      this.v += ((this.to - this.x) * this.k - this.v * this.c) * h
      this.x += this.v * h
    }
    return this.x
  }
  jump(x = this.to) { this.x = this.to = x; this.v = 0 }
  get still() { return Math.abs(this.v) < 0.05 && Math.abs(this.to - this.x) < 0.05 }
}
