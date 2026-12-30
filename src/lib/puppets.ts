/**
 * A puppet theatre for coffee. Two photographed wooden hands with jointed fingers hold a glass and everything that can go in it.
 * The section owns the words and the buttons. This works out where every finger, string and drop is, once a frame.
 */
import type { Build } from '../data/drinks'
import type { GlassHandle } from '../components/Glass'
import { GLASS, surfaceY, type Pour } from './brew'
import { blend, clamp, mix, reduced } from './motion'
import { recipe } from './liquid'
import { sfx } from './sound'
import { Spring } from './spring'

export type Key = keyof Build
export type Hung = Exclude<Key, 'size'>
type Finger = 'index' | 'middle' | 'ring' | 'pinky' | 'thumb'
interface P { x: number; y: number }

// ------------------------------------------------------------------ the hand
/** Back to front. Where each piece of the photograph sits, in thousandths of the hand's width. */
export const HAND = {
  tall: 1025,
  layers: [
    ['core', 212, 365, 224, 416], ['pinky', 383, 540, 350, 326], ['ring', 279, 690, 258, 328], ['middle', 117, 490, 347, 498],
    ['index', 72, 298, 315, 713], ['palm', 166, 0, 833, 826], ['thumb', 317, 332, 302, 412],
  ],
} as const
const WRIST = { x: 900, y: 120 }
/** turn is the knuckle, a and b the two sides of the finger where the string goes round, tip the way it points, off where the string leaves the loop. */
const FINGERS: Record<Finger, { turn: P; a: P; b: P; tip: P; off: number; down: number }> = {
  index: { turn: { x: 288, y: 377 }, a: { x: 87, y: 907 }, b: { x: 178, y: 920 }, tip: { x: -0.1, y: 1 }, off: 0.5, down: 1 },
  middle: { turn: { x: 293, y: 433 }, a: { x: 319, y: 897 }, b: { x: 390, y: 822 }, tip: { x: 0.78, y: 0.62 }, off: 0.04, down: 1 },
  ring: { turn: { x: 358, y: 533 }, a: { x: 463, y: 983 }, b: { x: 503, y: 904 }, tip: { x: 0.62, y: 0.78 }, off: 0.04, down: 1 },
  pinky: { turn: { x: 467, y: 550 }, a: { x: 621, y: 836 }, b: { x: 654, y: 752 }, tip: { x: 0.9, y: 0.42 }, off: 0.04, down: 1 },
  thumb: { turn: { x: 546, y: 367 }, a: { x: 322, y: 662 }, b: { x: 437, y: 677 }, tip: { x: -0.35, y: 0.94 }, off: 0.5, down: -1 },
}

/** The hinge of one piece, as a CSS transform origin. The palm has none. */
export function hinge([part, x, y, w, h]: (typeof HAND.layers)[number]) {
  const f = FINGERS[part as Finger]
  return f && `${((f.turn.x - x) / w) * 100}% ${((f.turn.y - y) / h) * 100}%`
}

/** Which finger holds what. The left hand is 0, and at says where on the thing the string is tied. */
export const STRINGS: { hand: 0 | 1; finger: Finger; to: Key; at: number }[] = [
  { hand: 0, finger: 'thumb', to: 'size', at: -0.44 }, { hand: 1, finger: 'thumb', to: 'size', at: 0.44 },
  { hand: 0, finger: 'index', to: 'size', at: -0.94 }, { hand: 1, finger: 'index', to: 'size', at: 0.94 },
  { hand: 0, finger: 'middle', to: 'shots', at: 1 }, { hand: 0, finger: 'ring', to: 'shots', at: 0 },
  { hand: 0, finger: 'pinky', to: 'milk', at: 0 },
  { hand: 1, finger: 'middle', to: 'ice', at: 0 }, { hand: 1, finger: 'ring', to: 'ice', at: 1 },
  { hand: 1, finger: 'pinky', to: 'sweet', at: 0 },
]

// ------------------------------------------------------------------ what hangs from it
/** Sizes are in stage units. hang, ties and lip are shares of the picture. to is where the lip ends up over the glass, tip how far it turns to pour. */
interface Spec { w: number; h: number; hang: [number, number]; ties: [number, number][]; lip: [number, number]; tip: number; to: [number, number]; low?: number; flow?: { w: number; end: number; ink: [string, string, string]; slow?: boolean; cone?: boolean } }
const MILKY = (a: string, b: string, c: string): NonNullable<Spec['flow']> => ({ w: 17, end: 8, ink: [a, b, c] })
const SPEC: Record<Hung, Record<string, Spec>> = {
  milk: {
    whole: { w: 72, h: 209, hang: [0.5, 0.185], ties: [[0.5, 0.17]], lip: [0.6, 0.012], tip: 114, to: [-0.1, -42], flow: MILKY('#fff8ee', '#ffffff', '#e6d5c0') },
    oat: { w: 72, h: 209, hang: [0.5, 0.185], ties: [[0.5, 0.17]], lip: [0.6, 0.012], tip: 114, to: [-0.1, -42], flow: MILKY('#efdcbc', '#fff3dc', '#cdae82') },
    coconut: { w: 134, h: 102, hang: [0.52, 0.05], ties: [[0.52, 0.03]], lip: [0.95, 0.5], tip: 56, to: [0.02, -36], low: 92, flow: MILKY('#fffefb', '#ffffff', '#dcdad6') },
  },
  shots: { any: { w: 214, h: 53, hang: [0.6, 0.12], ties: [[0.05, 0.3], [0.8, 0.13]], lip: [0.855, 0.97], tip: 0, to: [0, -48], flow: { w: 44, end: 6.5, ink: ['#7b3d14', '#d99a4a', '#35160a'], cone: true } } },
  ice: { any: { w: 104, h: 104, hang: [0.5, 0.08], ties: [[0.46, 0.06], [0.54, 0.06]], lip: [0.5, 0.9], tip: 0, to: [0, -34] } },
  sweet: {
    honey: { w: 128, h: 98, hang: [0.58, 0.36], ties: [[0.58, 0.34]], lip: [0.345, 0.96], tip: 0, to: [0.24, -16], flow: { w: 6, end: 3.4, ink: ['#e39a16', '#ffe08a', '#a85f06'], slow: true } },
    caramel: { w: 88, h: 121, hang: [0.93, 0.02], ties: [[0.93, 0.02]], lip: [0.27, 0.97], tip: 0, to: [0.2, -14], flow: { w: 12, end: 5, ink: ['#b8621b', '#f0a552', '#7a3708'], slow: true } },
    chocolate: { w: 70, h: 110, hang: [0.55, 0.02], ties: [[0.55, 0.02]], lip: [0.3, 0.97], tip: 0, to: [0.18, -16], flow: { w: 10, end: 4.6, ink: ['#3a180d', '#8a4a2c', '#1c0a05'], slow: true } },
  },
}
const NOTHING: Record<Hung, string> = { milk: 'whole', shots: 'any', ice: 'any', sweet: 'honey' }
export const isNone = (k: Key, b: Build) => b[k] === 'none'
/** What to hang up for a choice. "None" keeps the last thing on its string, pulled up out of the way. */
const picture = (k: Hung, b: Build, was: string) => (k === 'milk' || k === 'sweet' ? (isNone(k, b) ? was : String(b[k])) : 'any')

const SCALE = { s: 0.84, m: 0.93, l: 1.03 }
const PULL = 40 // how far down before it clicks

/** rest is where things hang from their finger: x towards the glass, y down. */
interface Layout { wide: boolean; u: number; hand: number; wrist: P; glass: number; floor: number; rest: Record<Hung, P> }
/** One unit is a pixel on a big screen. head is how much of the top the words take up on a phone, or 0 where they stand beside the glass. */
function plan(W: number, H: number, head = 0): Layout {
  if (!head) {
    // Between a phone and a laptop the hands come in closer, but their arms always reach the edge.
    const close = clamp((W - 600) / 420), edge = mix(590, 640, close), u = clamp(Math.min(W / mix(1180, 1400, close), H / 750), 0.4, 1.2)
    return { wide: true, u, hand: 430 * u, wrist: { x: Math.max(edge * u, Math.min(W / 2 + 10, 700 * u)), y: -22 * u }, glass: 414 * u, floor: H - 58 * u, rest: { shots: { x: 26, y: 98 }, milk: { x: -10, y: 84 }, ice: { x: 8, y: 104 }, sweet: { x: -14, y: 100 } } }
  }
  const u = clamp(Math.min(W / 370, (H - head) / 424), 0.7, 1.7) * 0.56
  return { wide: false, u, hand: 338 * u, wrist: { x: Math.max(446 * u, W / 2 + 40 * u), y: head + 24 * u }, glass: 400 * u, floor: H - 50 * u, rest: { shots: { x: 14, y: 58 }, milk: { x: 14, y: 196 }, ice: { x: 8, y: 84 }, sweet: { x: 10, y: 196 } } }
}

// ------------------------------------------------------------------ the show
interface Cue { key: Key; b: Build; t: number; wait: number; pic: string; swap: boolean; swapped: boolean; flowing: boolean; hit: boolean; over: boolean }
interface Flow { key: Hung; spec: Spec; t: number; stop: number; last: P }
interface Drop { x: number; y: number; vx: number; vy: number; r: number; ink: string; life: number }
class Puppet {
  x = new Spring(0, 62, 11); y = new Spring(0, 62, 11); r = new Spring(0, 70, 9)
  /** 0 hanging, 1 pulled up under the finger, 2 out of sight. */
  up = new Spring(0, 120, 17)
  pop = new Spring(1, 210, 15)
  pic = 'any'
  over = 0
  tip = 0
  off = -1
}

/** Something being pulled down by hand. */
interface Held { key: Key; id: number; x: number; y: number; sx: number; sy: number; pull: number; armed: boolean; moved: boolean }
interface Talk { hang(k: Hung, pic: string): void; ice(b: Build): void; pull(k: Key): void }

export class Theatre {
  private W = 0
  private H = 0
  private L: Layout = plan(1412, 750)
  private at = { hands: [] as HTMLElement[], fingers: [] as Record<string, HTMLElement>[], props: {} as Record<Hung, HTMLElement>, glass: null as HTMLElement | null, cords: [] as SVGPathElement[], back: null as HTMLElement | null, words: null as HTMLElement | null }
  private ctx: CanvasRenderingContext2D | null = null
  private wet: HTMLCanvasElement | null = null
  private hands = [0, 1].map(() => ({ x: new Spring(0, 58, 12), y: new Spring(-520, 46, 11), r: new Spring(0, 40, 9), press: Object.fromEntries(Object.keys(FINGERS).map((f) => [f, new Spring(0, 150, 15)])) as Record<Finger, Spring> }))
  private puppets: Record<Hung, Puppet> = { milk: new Puppet(), shots: new Puppet(), ice: new Puppet(), sweet: new Puppet() }
  private g = { y: new Spring(-520, 80, 11), x: new Spring(0, 60, 10), r: new Spring(0, 80, 9), size: new Spring(SCALE.m, 190, 15), wave: new Spring(0, 30, 4) }
  private mix = { amount: new Spring(0.6, 20, 8.5), dark: new Spring(0.34, 20, 8.5), run: new Spring(0, 5, 4.6), level: new Spring(1, 26, 8), tint: new Spring(1, 14, 7) }
  private milk: [string, string] = ['#FBEEDC', '#FBEEDC']
  private sweet = '#b8621b'
  private cues: Cue[] = []
  private flows: Flow[] = []
  private drops: Drop[] = []
  private dust = Array.from({ length: 26 }, (_, i) => ({ x: ((i * 0.618) % 1) * 2 - 1, y: (i * 0.377) % 1, r: 0.6 + (i % 4) * 0.35, v: 0.012 + (i % 5) * 0.004 }))
  private buzz = STRINGS.map(() => 0)
  private look = { x: 0, y: 0, tx: 0, ty: 0 }
  private held: Held | null = null
  private entered = false
  private busy = false
  /** Seconds left of drawing every frame, and time the glass has not been told about yet. */
  private awake = 0
  private owed = 0
  private odd = false

  constructor(private root: HTMLElement, private glass: () => GlassHandle | null, private seen: Build, private talk: Talk) {
    const all = <T extends Element>(s: string) => [...root.querySelectorAll<T & HTMLElement>(s)]
    this.at.hands = all('.hand')
    this.at.fingers = this.at.hands.map((h) => Object.fromEntries([...h.children].map((e) => [(e as HTMLElement).dataset.part!, e as HTMLElement])))
    for (const e of all('.puppet')) this.at.props[e.dataset.prop as Hung] = e
    this.at.glass = root.querySelector('.hang')
    this.at.cords = [...root.querySelectorAll<SVGPathElement>('.cords path')]
    this.at.back = root.querySelector('.stage-back')
    this.at.words = root.querySelector('.stage-words')
    this.wet = root.querySelector('.stage-wet')
    this.ctx = this.wet?.getContext('2d') ?? null
    for (const k of Object.keys(this.puppets) as Hung[]) {
      this.puppets[k].pic = picture(k, seen, NOTHING[k])
      if (isNone(k, seen)) this.puppets[k].up.jump(1)
    }
  }

  private spec(k: Hung) { return SPEC[k][this.puppets[k].pic]! }
  private get c() { return this.W / 2 }

  private lay() {
    const first = !this.W
    this.W = this.root.clientWidth; this.H = this.root.clientHeight
    if (!this.W || !this.H) return
    const head = this.at.words?.offsetHeight ?? this.H, L = (this.L = plan(this.W, this.H, head < this.H * 0.7 ? head : 0)), { u } = L
    this.at.hands.forEach((h) => { h.style.width = `${L.hand}px`; h.style.height = `${(L.hand * HAND.tall) / 1000}px` })
    this.dress()
    const g = this.at.glass!
    g.style.height = `${L.glass}px`
    g.style.top = `${L.floor - L.glass}px`
    const k = Math.min(2, devicePixelRatio || 1)
    if (this.wet && this.ctx) { const w = Math.min(this.W, 620 * u); this.wet.style.cssText = `left:${this.c - w / 2}px;width:${w}px`; this.wet.width = w * k; this.wet.height = this.H * k }
    this.root.style.setProperty('--u', `${u}px`)
    this.root.style.setProperty('--floor', `${this.H - L.floor}px`)
    if (first || reduced()) for (const key of Object.keys(this.puppets) as Hung[]) { const p = this.puppets[key], r = this.rest(key); p.x.jump(r.x); p.y.jump(r.y); }
  }
  /** Sizes everything that hangs, for the picture it has now. */
  private dress() {
    for (const k of Object.keys(this.puppets) as Hung[]) {
      const s = this.spec(k), e = this.at.props[k]
      e.style.width = `${s.w * this.L.u}px`; e.style.height = `${s.h * this.L.u}px`
      e.style.transformOrigin = `${s.hang[0] * 100}% ${s.hang[1] * 100}%`
    }
  }

  /** From the photograph of the hand to the stage. */
  private palm(hand: 0 | 1, p: P): P {
    const h = this.hands[hand]!, { L } = this, side = hand ? 1 : -1, a = ((18 + h.r.x) * Math.PI) / 180, s = L.hand / 1000
    const x = p.x - WRIST.x, y = p.y - WRIST.y
    return { x: this.c + side * (L.wrist.x + (x * Math.cos(a) - y * Math.sin(a)) * s) + h.x.x, y: L.wrist.y + (x * Math.sin(a) + y * Math.cos(a)) * s + h.y.x }
  }
  private finger(hand: 0 | 1, f: Finger, p: P): P {
    const F = FINGERS[f], a = (this.hands[hand]!.press[f].x * F.down * Math.PI) / 180, x = p.x - F.turn.x, y = p.y - F.turn.y
    return this.palm(hand, { x: F.turn.x + x * Math.cos(a) - y * Math.sin(a), y: F.turn.y + x * Math.sin(a) + y * Math.cos(a) })
  }
  private loop(hand: 0 | 1, f: Finger) {
    const F = FINGERS[f], w = Math.hypot(F.b.x - F.a.x, F.b.y - F.a.y) * 0.42
    const m = { x: (F.a.x + F.b.x) / 2 + F.tip.x * w, y: (F.a.y + F.b.y) / 2 + F.tip.y * w }, t = F.off
    const q = (v: 'x' | 'y') => (1 - t) ** 2 * F.a[v] + 2 * t * (1 - t) * m[v] + t * t * F.b[v]
    return { a: this.finger(hand, f, F.a), m: this.finger(hand, f, m), b: this.finger(hand, f, F.b), out: this.finger(hand, f, { x: q('x'), y: q('y') }) }
  }
  private holder(k: Hung) { return STRINGS.find((s) => s.to === k)! }
  /** Where something hangs when nothing is going on. */
  private rest(k: Hung): P {
    const s = this.holder(k), from = this.loop(s.hand, s.finger).out, r = this.L.rest[k], up = this.puppets[k].up.x
    // Pulled up, it sits right under the finger. Further than that and it leaves over the top of the stage.
    const y = (r.y + (this.L.wide ? this.spec(k).low ?? 0 : 0)) * (1 - Math.min(1, up) * 0.62) - Math.max(0, up - 1) * 620
    const h = this.hands[s.hand]!
    // While the hand is away over the glass, the rest of its things swing along less than halfway.
    return { x: from.x - h.x.x * 0.62 + r.x * this.L.u * (s.hand ? -1 : 1), y: from.y - Math.min(0, h.y.x) * 0.6 + y * this.L.u }
  }
  /** Where something has to hang for its lip to be over the glass. */
  private above(k: Hung): P { const s = this.spec(k), o = this.turned(s, s.lip, s.tip), g = this.rim(s.to[0]); return { x: g.x - o.x, y: g.y + s.to[1] * this.L.u - o.y } }
  private rim(dx = 0): P { const g = this.at.glass!; const s = this.g.size.x; return { x: this.c + this.g.x.x + dx * g.offsetWidth * s, y: this.L.floor - this.L.glass * s + this.g.y.x } }
  private turned(s: Spec, at: [number, number], deg: number): P {
    const a = (deg * Math.PI) / 180, x = (at[0] - s.hang[0]) * s.w * this.L.u, y = (at[1] - s.hang[1]) * s.h * this.L.u
    return { x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) }
  }
  private lip(k: Hung): P { const p = this.puppets[k], s = this.spec(k), o = this.turned(s, s.lip, p.r.x); return { x: p.x.x + o.x, y: p.y.x + o.y } }

  // ---------------------------------------------------------------- asking for something
  /** Plays a change. Until its moment comes, the glass keeps showing what was there before. */
  cue(key: Key, b: Build, wait = 0) {
    const old = this.cues.find((c) => c.key === key)
    if (old) this.settle(old)
    this.cues = this.cues.filter((c) => c !== old)
    if (reduced()) {
      if (key !== 'size') { const p = this.puppets[key]; p.pic = picture(key, b, p.pic); p.up.jump(isNone(key, b) ? 1 : 0); this.talk.hang(key, p.pic); this.dress() }
      this.show(key, b)
      return
    }
    const pic = key === 'size' ? '' : picture(key, b, this.puppets[key].pic)
    this.cues.push({ key, b, t: 0, wait, pic, swap: key !== 'size' && pic !== this.puppets[key].pic, swapped: false, flowing: false, hit: false, over: false })
  }
  /** Lets go of whatever was still being poured, as if it had been finished. */
  private settle(c: Cue) {
    if (c.key !== 'size') { const p = this.puppets[c.key]; p.over = 0; p.tip = 0; p.pop.to = 1 }
    for (const f of this.flows) if (f.key === c.key && f.stop < 0) f.stop = f.t
  }
  private show(key: Key, b: Build) {
    const was = this.seen
    this.seen = { ...was, [key]: b[key] }
    if (key === 'milk' && b.milk !== 'none') { this.milk = [was.milk === 'none' ? recipe({ id: 'build', build: b }).milk : blend(this.milk[0], this.milk[1], clamp(this.mix.tint.x)), recipe({ id: 'build', build: b }).milk]; this.mix.tint.jump(0); this.mix.tint.to = 1 }
    if (key === 'sweet' && b.sweet !== 'none') this.sweet = recipe({ id: 'build', build: b }).sweet
    if (key === 'ice') this.talk.ice(b)
  }

  /** Moves one cue along by a frame. True when it is over. */
  private play(c: Cue, dt: number): boolean {
    if (c.wait > 0) { c.wait -= dt; return false }
    c.t += dt
    const { t, key } = c
    if (key === 'size') {
      if (!c.flowing) { c.flowing = true; this.g.y.to = -74 * this.L.u; this.g.wave.v += 7; this.shake('size', 0.5) }
      if (!c.hit && t > 0.2) { c.hit = true; this.show('size', c.b); this.g.r.v += 34 }
      if (t > 0.46) { this.g.y.to = 0; this.g.wave.v -= 5; return true }
      return false
    }
    const p = this.puppets[key], gone = isNone(key, c.b)
    if (gone) {
      p.up.to = 1; p.over = 0; p.tip = 0
      if (!c.hit && t > 0.1) { c.hit = true; this.show(key, c.b); this.glass()?.stir(0.7); sfx.remove() }
      return t > 0.3
    }
    // a different thing: up and away with the old one, down with the new one
    const go = c.swap ? 0.34 : 0
    if (c.swap && !c.swapped) {
      p.up.to = 2
      if (t < go) return false
      c.swapped = true; p.pic = c.pic; this.talk.hang(key, c.pic); this.dress()
      p.x.jump(this.rim().x + (this.holder(key).hand ? 1 : -1) * 120 * this.L.u); p.y.jump(-140 * this.L.u)
    }
    p.up.to = 0
    const start = go + 0.46, long = key === 'milk' ? 1 : key === 'shots' ? 0.42 + 0.3 * c.b.shots : key === 'ice' ? 0.3 : 1.15
    p.over = t < start + long ? 1 : 0
    p.tip = t > start - 0.2 && t < start + long - 0.06 ? 1 : 0
    if (!c.flowing && t > start) {
      c.flowing = true
      if (key === 'ice') { p.pop.to = 0; sfx.burst() }
      else { this.flows.push({ key, spec: this.spec(key), t: 0, stop: -1, last: this.lip(key) }); key === 'sweet' ? sfx.pour(0.5) : sfx.pour(long) }
    }
    if (!c.hit && t > start + (key === 'ice' ? 0.02 : key === 'sweet' ? 0.24 : 0.17)) {
      c.hit = true; this.show(key, c.b)
      this.glass()?.stir(key === 'sweet' ? 0.4 : 1)
      if (key === 'milk' || key === 'shots') this.mix.level.v -= 0.95
      this.g.wave.v += key === 'ice' ? 9 : 5
    }
    if (c.hit && t < start + long && key !== 'ice') this.g.wave.v += Math.sin(t * 31) * 26 * dt
    if (t > start + long) for (const f of this.flows) if (f.key === key && f.stop < 0) f.stop = f.t
    if (key === 'ice' && t > start + 0.62) p.pop.to = 1
    return t > start + long + 0.3
  }
  /** Sets the strings of one thing trembling. */
  private shake(k: Key, force = 1) { STRINGS.forEach((s, i) => { if (s.to === k) this.buzz[i] = Math.max(this.buzz[i]!, force) }) }

  // ---------------------------------------------------------------- pulling by hand
  grab(key: Key, e: { pointerId: number; clientX: number; clientY: number; button: number }) {
    if (e.button || this.held) return
    const held: Held = { key, id: e.pointerId, x: 0, y: 0, sx: e.clientX, sy: e.clientY, pull: 0, armed: false, moved: false }
    this.held = held
    const move = (m: PointerEvent) => {
      if (m.pointerId !== held.id) return
      const dx = m.clientX - held.sx, dy = m.clientY - held.sy, d = Math.hypot(dx, dy) || 1, far = 150 * this.L.u
      if (d > 6) held.moved = true
      // Rubbery, so it never feels like it snapped.
      const k = far / (far + d) + 0.12
      held.x = dx * k; held.y = dy * k; held.pull = Math.max(0, held.y) + Math.abs(held.x) * 0.45
      if (!held.armed && held.pull > PULL * this.L.u) { held.armed = true; navigator.vibrate?.(14); sfx.tick(); this.shake(key) }
      if (held.armed && held.pull < PULL * 0.45 * this.L.u) held.armed = false
    }
    const up = (m: PointerEvent) => {
      if (m.pointerId !== held.id) return
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up)
      this.held = null
      if (m.type === 'pointerup' && (held.armed || !held.moved)) { this.shake(key); this.talk.pull(key) }
    }
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up)
  }
  /** Where the pointer is, from -1 to 1. The scenery leans a little the other way. */
  lean(x: number, y: number) { this.look.tx = x; this.look.ty = y }

  // ---------------------------------------------------------------- every frame
  step(dt: number, t: number) {
    const el = this.root
    if (el.clientWidth !== this.W || el.clientHeight !== this.H) this.lay()
    if (!this.W || !this.H || !this.glass()?.el) return
    const still = reduced(), { L } = this, { u } = L
    if (!this.entered) {
      const r = el.getBoundingClientRect()
      if (still || (r.top < innerHeight * 0.62 && r.bottom > innerHeight * 0.3)) { this.entered = true; el.dataset.on = '' }
    }
    this.cues = this.cues.filter((c) => !this.play(c, dt))
    const busy = this.cues.length > 0 || this.flows.length > 0
    if (busy !== this.busy) { this.busy = busy; busy ? (el.dataset.busy = '') : delete el.dataset.busy }

    const s = this.look
    s.x += (s.tx - s.x) * Math.min(1, dt * 4); s.y += (s.ty - s.y) * Math.min(1, dt * 4)
    this.moveHands(dt, t, still, u)
    this.moveProps(dt, t, still, u)
    this.moveGlass(dt, t, still, u)
    this.drawCords(t, dt, still, u)
    this.drawWet(dt, t, still, u)
    if (this.at.back) this.at.back.style.transform = `translate(${(-s.x * 9).toFixed(1)}px, ${(-s.y * 5).toFixed(1)}px) scale(1.03)`
    if (this.at.words) this.at.words.style.transform = `translateX(${(-s.x * 5).toFixed(1)}px)`
  }

  private moveHands(dt: number, t: number, still: boolean, u: number) {
    const held = this.held
    this.hands.forEach((h, i) => {
      const side = i ? 1 : -1, press: Partial<Record<Finger, number>> = {}
      const jobs = (Object.keys(this.puppets) as Hung[]).filter((k) => this.puppets[k].over && this.holder(k).hand === i).length || 1
      let x = 0, y = this.entered ? 0 : -560 * u
      for (const st of STRINGS) if (st.hand === i) {
        const p = st.to === 'size' ? null : this.puppets[st.to]
        let push = p ? p.over * (p.tip ? 5.4 : 3.4) + (p.up.x > 0.4 ? -2.4 : 0) : clamp(-this.g.y.x / (74 * u)) * -3
        if (held?.key === st.to) push += clamp(held.pull / (90 * u)) * 7
        press[st.finger] = push
        // The hand goes up and over with whatever it is pouring, so the string always comes down to it.
        if (p?.over && this.holder(st.to as Hung) === st) {
          const tie = this.loop(st.hand, st.finger).out, a = this.above(st.to as Hung)
          x += (a.x + side * 160 * u - (tie.x - h.x.x)) / jobs; y += Math.min(0, a.y - 58 * u - (tie.y - h.y.x)) / jobs
        }
      }
      if (held && STRINGS.some((q) => q.hand === i && q.to === held.key)) { y += held.pull * 0.2; x += held.x * 0.1 }
      if (this.cues.some((c) => c.key === 'size' && !c.wait)) y -= 26 * u
      h.x.to = clamp(x, -240 * u, 240 * u); h.y.to = y; h.r.to = 0
      const idle = still || !this.entered ? 0 : 1
      h.x.to += (Math.sin(t * 0.52 + i * 2.1) * 3 * idle - this.look.x * 9) * u
      h.y.to += (Math.sin(t * 0.83 + i * 1.3) * 3.2 * idle - this.look.y * 6) * u
      for (const v of [h.x, h.y, h.r]) still ? v.jump() : v.step(dt)
      const k = this.L.hand / 1000
      this.at.hands[i]!.style.transform = `translate(${(this.c + side * this.L.wrist.x + h.x.x).toFixed(2)}px, ${(this.L.wrist.y + h.y.x).toFixed(2)}px) scale(${side}, 1) rotate(${(18 + h.r.x).toFixed(3)}deg) translate(${-WRIST.x * k}px, ${-WRIST.y * k}px)`
      ;(Object.keys(FINGERS) as Finger[]).forEach((f, n) => {
        const v = h.press[f]
        v.to = (press[f] ?? 0) + Math.sin(t * (0.9 + n * 0.17) + n * 1.7 + i) * 0.9 * idle
        still ? v.jump() : v.step(dt)
        this.at.fingers[i]![f]!.style.transform = `rotate(${(v.x * FINGERS[f].down).toFixed(3)}deg)`
      })
    })
  }

  private moveProps(dt: number, t: number, still: boolean, u: number) {
    for (const k of Object.keys(this.puppets) as Hung[]) {
      const p = this.puppets[k], s = this.spec(k), held = this.held?.key === k ? this.held : null
      const to = this.rest(k)
      if (p.over) Object.assign(to, this.above(k))
      if (held) { to.x += held.x; to.y += held.y }
      p.x.to = to.x; p.y.to = to.y
      const vx = p.x.v
      for (const q of [p.x, p.y]) { q.k = held ? 420 : 62; q.c = held ? 34 : 11; still ? q.jump() : q.step(dt) }
      p.r.to = (p.tip ? s.tip : 0) + clamp(-p.x.v * 0.035 / Math.max(0.5, u), -16, 16) + (still ? 0 : Math.sin(t * 0.9 + s.w) * 1.1)
      p.r.k = p.tip || Math.abs(p.r.x) > 30 ? 90 : 70; p.r.c = p.tip || Math.abs(p.r.x) > 30 ? 15 : 9
      if (!still) p.r.v += clamp((vx - p.x.v) * 0.02, -3, 3)
      for (const q of [p.r, p.up, p.pop]) still ? q.jump() : q.step(dt)
      const e = this.at.props[k], w = s.w * u, h = s.h * u
      e.style.transform = `translate(${(p.x.x - s.hang[0] * w).toFixed(2)}px, ${(p.y.x - s.hang[1] * h).toFixed(2)}px) rotate(${p.r.x.toFixed(2)}deg) scale(${Math.max(0.001, p.pop.x * (1 - clamp(p.up.x) * 0.16)).toFixed(3)})`
      // Left out, it hangs in the dark above the light.
      const off = Math.round(clamp(p.up.x) * 20) / 20
      if (off !== p.off) { p.off = off; e.style.setProperty('--off', String(off)) }
    }
  }

  private moveGlass(dt: number, t: number, still: boolean, u: number) {
    const { g, mix: m } = this, held = this.held?.key === 'size' ? this.held : null, el = this.at.glass!
    if (!this.cues.some((c) => c.key === 'size' && !c.wait)) g.y.to = this.entered ? (held ? -held.pull * 0.34 : 0) : -620 * u
    g.size.to = SCALE[this.seen.size]; g.x.to = held ? held.x * 0.2 : 0
    g.r.to = held ? held.x * 0.05 : 0; g.wave.to = 0
    for (const v of Object.values(g)) still ? v.jump() : v.step(dt)
    // it lands on the stage, not in it
    if (g.y.x > 0) { g.y.x = 0; if (g.y.v > 0) { if (g.y.v > 160 * u) { g.wave.v += 6; this.glass()?.stir(0.4) } g.y.v *= -0.26 } }
    const r = g.r.x + (g.y.x < -4 ? Math.sin(t * 5) * 0.8 : 0), sc = g.size.x
    el.style.transform = `translate(${(this.c - el.offsetWidth / 2 + g.x.x).toFixed(2)}px, ${g.y.x.toFixed(2)}px) rotate(${r.toFixed(3)}deg) scale(${sc.toFixed(4)})`
    const mixed = recipe({ id: 'build', build: this.seen })
    m.amount.to = mixed.amount; m.dark.to = mixed.dark; m.run.to = mixed.run; m.level.to = 1
    for (const v of Object.values(m)) still ? v.jump() : v.step(dt)
    const look: Pour = {
      milk: blend(this.milk[0], this.milk[1], clamp(m.tint.x)), sweet: this.sweet, amount: Math.max(0, m.amount.x), dark: clamp(m.dark.x), run: clamp(m.run.x),
      level: clamp(m.level.x, 0.6, 1), tilt: clamp(-g.r.x * 0.0018 - g.x.v * 0.00006, -0.03, 0.03), wave: clamp(g.wave.x, -1.6, 1.6), lift: Math.max(0, -g.y.x) / (this.L.glass * sc),
    }
    // With nothing going on it only drifts, so every other frame is plenty and the battery lasts longer.
    this.awake = this.busy || this.held || Math.abs(g.y.v) > 4 ? 1.6 : this.awake - dt
    this.owed += dt
    if (still || this.awake > 0 || (this.odd = !this.odd)) { this.glass()!.frame(this.owed, t, look); this.owed = 0 }
  }
  private drawCords(t: number, dt: number, still: boolean, u: number) {
    const g = this.at.glass!, gw = g.offsetWidth * this.g.size.x, gh = this.L.glass * this.g.size.x, ga = (this.g.r.x * Math.PI) / 180
    const f = (n: number) => n.toFixed(1)
    STRINGS.forEach((s, i) => {
      const loop = this.loop(s.hand, s.finger), a = loop.out
      let b: P, sway = 0
      if (s.to === 'size') {
        const x = GLASS.rimX * s.at * gw, y = -gh * (1 - GLASS.rimY) + Math.sqrt(1 - s.at * s.at) * GLASS.rimRy * gh * (Math.abs(s.at) < 0.6 ? -1 : 1)
        b = { x: this.c + this.g.x.x + x * Math.cos(ga) - y * Math.sin(ga), y: this.L.floor + this.g.y.x + x * Math.sin(ga) + y * Math.cos(ga) }
      } else {
        const p = this.puppets[s.to], sp = this.spec(s.to), o = this.turned(sp, sp.ties[Math.min(s.at, sp.ties.length - 1)]!, p.r.x)
        b = { x: p.x.x + o.x, y: p.y.x + o.y }
        sway = clamp(-p.x.v * 0.05, -26, 26)
      }
      this.buzz[i]! *= Math.exp(-dt * 5)
      const wob = still ? 0 : Math.sin(t * 52 + i) * this.buzz[i]! * 7 * u
      const slack = s.to === 'size' ? 5 * u + Math.max(0, -this.g.y.x) * 0.22 : 0
      const line = `M${f(a.x)} ${f(a.y)}Q${f((a.x + b.x) / 2 + sway * u + wob)} ${f((a.y + b.y) / 2 + slack)} ${f(b.x)} ${f(b.y)}`
      const ring = `M${f(loop.a.x)} ${f(loop.a.y)}Q${f(loop.m.x)} ${f(loop.m.y)} ${f(loop.b.x)} ${f(loop.b.y)}`
      this.at.cords[i * 2]!.setAttribute('d', line + ring)
      this.at.cords[i * 2 + 1]!.setAttribute('d', line + ring)
    })
  }

  // ---------------------------------------------------------------- liquids
  private drawWet(dt: number, t: number, still: boolean, u: number) {
    const x = this.ctx, c = this.wet
    if (!x || !c) return
    const k = Math.min(2, devicePixelRatio || 1), left = this.c - c.width / k / 2
    x.setTransform(1, 0, 0, 1, 0, 0)
    x.clearRect(0, 0, c.width, c.height)   // in real pixels: with the browser zoomed out, k is below 1 and would leave a rim uncleared
    x.setTransform(k, 0, 0, k, 0, 0)
    x.translate(-left, 0)
    const surface = this.L.floor + this.g.y.x - this.L.glass * this.g.size.x * (1 - surfaceY(this.mix.level.x)), half = (this.at.glass!.offsetWidth * this.g.size.x) / 2
    // dust in the beam
    if (!still && this.entered) for (const d of this.dust) {
      d.y -= d.v * dt; if (d.y < 0) d.y += 1
      const wide = mix(60, 250, d.y) * u
      x.globalAlpha = 0.34 * Math.sin(d.y * Math.PI) * (0.6 + 0.4 * Math.sin(t * 1.3 + d.x * 9))
      x.fillStyle = '#ffe9d2'
      x.beginPath(); x.arc(this.c + (d.x + Math.sin(t * 0.3 + d.y * 7) * 0.12) * wide, d.y * this.L.floor, d.r * Math.max(0.8, u), 0, 7); x.fill()
    }
    x.globalAlpha = 1
    this.flows = this.flows.filter((f) => {
      f.t += dt
      const from = f.stop < 0 ? (f.last = this.lip(f.key)) : f.last
      return this.stream(x, f, from, surface, half, dt, t, u)
    })
    this.drops = this.drops.filter((d) => {
      d.life -= dt; d.vy += 1500 * u * dt; d.x += d.vx * dt; d.y += d.vy * dt
      if (d.life <= 0 || (d.vy > 0 && d.y > surface + 4 * u)) return false
      x.fillStyle = d.ink; x.beginPath(); x.ellipse(d.x, d.y, d.r, d.r * (1 + Math.min(0.7, Math.abs(d.vy) / (900 * u))), Math.atan2(d.vy, d.vx) - Math.PI / 2, 0, 7); x.fill()
      return true
    })
  }
  /** One falling stream: where it has got to, how it thins on the way, and what it does when it lands. False once the last of it is in. */
  private stream(x: CanvasRenderingContext2D, f: Flow, from: P, surface: number, half: number, dt: number, t: number, u: number): boolean {
    const F = f.spec.flow!, fall = Math.max(8, surface - from.y), g = (F.slow ? 900 : 2300) * u, v0 = (F.slow ? 60 : 110) * u
    const depth = (s: number) => v0 * s + 0.5 * g * s * s
    const head = clamp(depth(f.t) / fall), tail = f.stop < 0 ? 0 : clamp(depth(f.t - f.stop) / fall)
    if (tail >= 1) return false
    const drift = (F.cone || F.slow ? 0 : 15) * u, N = 22
    const pts: { x: number; y: number; w: number }[] = []
    for (let i = 0; i <= N; i++) {
      const q = mix(tail, head, i / N), y = from.y + q * fall
      const thin = F.cone ? mix(F.w, F.end, clamp((q * fall) / (30 * u)) ** 0.55) : mix(F.w, F.end, Math.sqrt(q))
      const wob = Math.sin(q * 9 - t * 26) * 0.7 + Math.sin(q * 21 - t * 41) * 0.4
      const coil = F.slow ? Math.sin(t * 8 + q * 5) * q * q * 3.4 : wob * q
      const end = f.stop >= 0 ? clamp((i / N) * 5) : 1, start = head < 1 ? clamp((1 - i / N) * 4 + 0.35) : 1
      pts.push({ x: from.x + drift * Math.sqrt(q) + coil * u, y, w: Math.max(1.3, thin * u * (1 + wob * 0.07) * (0.35 + 0.65 * end) * start) / 2 })
    }
    const side = (l: number, r: number, ink: string) => {
      x.fillStyle = ink; x.beginPath()
      pts.forEach((p, i) => (i ? x.lineTo(p.x + p.w * l, p.y) : x.moveTo(p.x + p.w * l, p.y)))
      for (let i = pts.length - 1; i >= 0; i--) x.lineTo(pts[i]!.x + pts[i]!.w * r, pts[i]!.y)
      x.closePath(); x.fill()
    }
    x.globalAlpha = F.slow ? 0.94 : 1
    side(-1, 1, F.ink[2]); side(-1, 0.62, F.ink[0]); side(-0.62, -0.12, F.ink[1])
    x.globalAlpha = 1
    if (head >= 1 && !F.slow) {
      const at = pts[N]!.x
      if (Math.random() < dt * 42) this.drops.push({ x: at + (Math.random() - 0.5) * 10 * u, y: surface, vx: (Math.random() - 0.5) * 190 * u, vy: -(130 + Math.random() * 210) * u, r: (1.2 + Math.random() * 2.2) * u, ink: F.ink[Math.random() < 0.4 ? 1 : 0], life: 0.7 })
      x.strokeStyle = F.ink[1]
      for (let i = 0; i < 2; i++) { const q = (t * 2.6 + i * 0.5) % 1; x.globalAlpha = (1 - q) * 0.55; x.lineWidth = 1.5 * u; x.beginPath(); x.ellipse(at, surface + 1, Math.min(half * 0.8, (6 + q * 40) * u), (1.5 + q * 5) * u, 0, 0, 7); x.stroke() }
      x.globalAlpha = 1
    }
    return true
  }
}
