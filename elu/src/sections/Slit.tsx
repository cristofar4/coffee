import { useRef } from 'react'
import { Icon } from '../components/Icon'
import { img, mustPiece } from '../data/pieces'
import { naira } from '../lib/money'
import { ScrollTrigger, still, useGsap } from '../lib/motion'
import '../styles/slit.css'

type Pt = [number, number]
/** the tear, in percent of the screen: shut, peeking, open. Corner for corner the same shape three times. */
const SHUT: Pt[] = [[2, 51], [97.7, 50.4], [97.7, 50.9], [41.5, 52.2], [30.5, 52.2], [2, 51.4]]
const PEEK: Pt[] = [[2, 33], [97.7, 41], [97.7, 55], [41.5, 71], [30.5, 65], [2, 38]]
/** a flap of page stays on the left of a wide screen, or along the foot of a tall one, and holds the words */
const openWide: Pt[] = [[46, -14], [108, -10], [108, 112], [72, 118], [31, 117], [36.5, 56]]
const openTall = (f: number): Pt[] => [[-8, -14], [108, -10], [108, 96 - f], [58, 99 - f], [30, 100.5 - f], [-8, 103 - f]]
const CUTS: [Pt[], Pt[]][] = [[[[2, 55], [2, 55.3], [22, 54]], [[2, 51.5], [2, 59], [22, 66.5]]], [[[2, 59], [2, 59.2], [30.5, 56.5]], [[2, 70], [2, 76.5], [31, 77]]]]

const seg = (p: number, a: number, b: number) => { const t = Math.max(0, Math.min(1, (p - a) / (b - a))); return t * t * (3 - 2 * t) }
const mix = (a: Pt[], b: Pt[], t: number): Pt[] => a.map(([x, y], i) => [x + (b[i]![0] - x) * t, y + (b[i]![1] - y) * t])
const along = (pts: Pt[], i: number, t: number): Pt => { const a = pts[i]!; const b = pts[(i + 1) % pts.length]!; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] }
const loop = (pts: Pt[]) => [...pts, pts[0]!, [0, 0] as Pt].map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(',')

export function Slit() {
  const ref = useRef<HTMLElement>(null); const p = mustPiece('hoodie')
  useGsap(ref, (el) => {
    const pin = el.querySelector<HTMLElement>('.slit__pin')!; const page = el.querySelector<HTMLElement>('.slit__page')!; const grips = [...el.querySelectorAll<HTMLElement>('.slit__grip')]
    const draw = (q: number) => {
      const W = pin.clientWidth; const H = pin.clientHeight; const wide = W / H > 0.95
      const a = seg(q, 0.02, 0.3); const b = seg(q, 0.54, 0.88); const open = wide ? openWide : openTall((Math.min(272, H * 0.42) / H) * 100)
      const main = b > 0 ? mix(PEEK, open, b) : mix(SHUT, PEEK, a)
      page.style.clipPath = `polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, ${loop(main)}, ${CUTS.map(([s, m]) => loop(mix(mix(s, m, a), [s[0]!, s[0]!, s[0]!], b))).join(',')})`
      pin.style.setProperty('--a', a.toFixed(3)); pin.style.setProperty('--b', b.toFixed(3))
      const hold = seg(q, 0.1, 0.3); const top = along(main, 0, 0.2); const flap = along(main, 5, 0.42)
      const at: [Pt, number, number][] = [
        [wide ? [top[0] + (flap[0] - top[0]) * b, top[1] + (flap[1] - top[1]) * b] : top, wide ? 0 : -b * 30, wide ? -b * 94 : 0],
        [along(main, 0, 0.9), -b * 30, 0],
        [along(main, 3, 0.25), wide ? b * 30 : 0, wide ? 0 : b * 4],
      ]
      at.forEach(([[x, y], gone, turn], i) => { const g = grips[i]!; g.style.translate = `${(x / 100) * W}px ${((y + gone) / 100) * H}px`; g.style.rotate = `${turn}deg`; g.style.scale = String(0.2 + 0.8 * hold); g.style.opacity = String(Math.min(1, hold * 4)) })
    }
    if (still()) { const f = () => draw(1); f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f) }
    draw(0); const st = ScrollTrigger.create({ trigger: el, start: 'top 30%', end: 'bottom bottom', onUpdate: (s) => draw(s.progress), onRefresh: (s) => draw(s.progress) })
    const move = (e: PointerEvent) => { if (e.pointerType !== 'mouse' || !st.isActive) return; pin.style.setProperty('--mx', ((e.clientX / innerWidth) * 2 - 1).toFixed(3)); pin.style.setProperty('--my', ((e.clientY / innerHeight) * 2 - 1).toFixed(3)) }
    window.addEventListener('pointermove', move, { passive: true }); return () => window.removeEventListener('pointermove', move)
  })
  return (
    <section ref={ref} className="slit" id="opening" aria-labelledby="slit-h">
      <div className="slit__pin">
        <div className="slit__in"><img src={img('prop/peek')} alt="A model in wraparound sunglasses and a white hoodie, looking out through a tear in the page" width={1500} height={1890} loading="lazy" /></div>
        <div className="slit__shade"><div className="slit__page" /></div>
        <img className="slit__grip slit__grip--a" src={img('prop/grip-a')} alt="" loading="lazy" /><img className="slit__grip slit__grip--b" src={img('prop/grip-a')} alt="" loading="lazy" /><img className="slit__grip slit__grip--c" src={img('prop/grip-b')} alt="" loading="lazy" />
        <div className="slit__before"><h2 id="slit-h" className="h-xl">Someone is <br />behind this page</h2><p>Keep scrolling. They are pulling it open.</p></div>
        <div className="slit__after"><b className="h-l">Blank hoodie</b><p>Left undyed on purpose. The next step is yours.</p><a href="#make" className="btn btn--stitch">Make it yours<span className="num">from {naira(p.price)}</span><span className="disc"><Icon name="down" size={19} /></span></a></div>
      </div>
    </section>
  )
}
