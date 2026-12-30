/**
 * Every sound on the site is a bubble, made live with no audio files.
 * A real bubble rings like a tiny bell whose pitch climbs as it nears the surface, so that is what this does.
 */
import { get } from './store'

let ctx: AudioContext | null = null
let out: GainNode | null = null

function ready() {
  if (!get().sound || typeof AudioContext === 'undefined') return null
  if (!ctx) {
    ctx = new AudioContext()
    out = ctx.createGain()
    out.gain.value = 0.5
    const soft = ctx.createDynamicsCompressor()
    out.connect(soft).connect(ctx.destination)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

export function bubble(freq = 420, { rise = 2.1, len = 0.15, gain = 0.3, delay = 0, pan = 0 } = {}) {
  const c = ready()
  if (!c || !out) return
  const t = c.currentTime + delay
  const env = c.createGain()
  env.gain.setValueAtTime(0.0001, t)
  env.gain.exponentialRampToValueAtTime(gain, t + 0.006)
  env.gain.exponentialRampToValueAtTime(0.0001, t + len)
  const side = c.createStereoPanner()
  side.pan.value = pan
  env.connect(side).connect(out)
  for (const [mult, vol] of [[1, 1], [2.02, 0.16]] as const) {
    const o = c.createOscillator()
    const g = c.createGain()
    g.gain.value = vol
    o.frequency.setValueAtTime(freq * mult, t)
    o.frequency.exponentialRampToValueAtTime(freq * mult * rise, t + len * 0.9)
    o.connect(g).connect(env)
    o.start(t)
    o.stop(t + len + 0.02)
  }
}

const PENTA = [262, 294, 349, 392, 440, 523, 587, 698]
export const sfx = {
  /** blo-op */
  add: () => { bubble(250, { rise: 1.7, len: 0.11, gain: 0.34 }); bubble(430, { rise: 2.2, len: 0.17, gain: 0.32, delay: 0.085 }) },
  remove: () => bubble(620, { rise: 0.45, len: 0.16, gain: 0.24 }),
  pop: (n = 0) => bubble(560 + n * 60, { rise: 1.8, len: 0.07, gain: 0.16 }),
  tick: () => bubble(900, { rise: 1.25, len: 0.035, gain: 0.07 }),
  cord: (i: number) => bubble(PENTA[i % PENTA.length]!, { rise: 1.6, len: 0.2, gain: 0.26 }),
  burst: () => [0, 1, 2, 3, 4, 5].forEach((i) => bubble(300 + Math.random() * 700, { rise: 1.9, len: 0.09, gain: 0.13, delay: i * 0.035, pan: Math.random() * 1.6 - 0.8 })),
  /** A pour: bubbles that get higher as the cup gets fuller. */
  pour: (secs = 1.1) => {
    const n = Math.round(secs * 16)
    for (let i = 0; i < n; i++) bubble(220 + (i / n) * 620 + Math.random() * 90, { rise: 1.5, len: 0.08, gain: 0.12, delay: (i / n) * secs + Math.random() * 0.03, pan: Math.random() - 0.5 })
  },
}
