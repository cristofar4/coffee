import { useRef } from 'react'
import { Icon } from '../components/Icon'
import { img, mustPiece } from '../data/pieces'
import { naira } from '../lib/money'
import { gsap, still, useGsap } from '../lib/motion'
import { wear } from '../lib/route'
import '../styles/sun.css'

/** Torn prints of one photo. box = where on the photo (percent), rot = how the print lies, at = how far it slipped. */
const PRINTS = [
  { box: [0, 40, 42, 40], rot: -7, at: [-3.2, 1.6], from: [-70, 24, -34], z: 1 }, { box: [58, 30, 40, 42], rot: 9, at: [3.4, -1], from: [80, -20, 40], z: 2 },
  { box: [4, 68, 48, 31], rot: 7, at: [-2.4, 2.8], from: [-50, 80, 46], z: 3 }, { box: [50, 70, 46, 29], rot: -8, at: [2.6, 3.4], from: [64, 76, -50], z: 4 },
  { box: [10, 4, 34, 42], rot: 4, at: [-2.6, -1.2], from: [-64, -50, -28], z: 5 }, { box: [26, 32, 46, 36], rot: -3, at: [0.5, 0.3], from: [10, 90, 22], z: 7 },
  { box: [28, 62, 46, 35], rot: 3.5, at: [0.2, 1.3], from: [-16, 110, -18], z: 6 }, { box: [34, 1, 42, 38], rot: 5, at: [0.9, -1.5], from: [26, -96, 30], z: 8 },
] as const
/** a turned rectangle, as a clip-path on the whole photo, so the picture inside stays straight */
const cut = ([x, y, w, h]: readonly number[], rot: number) => { const R = 1300 / 1799; const cx = x! + w! / 2; const cy = y! + h! / 2; const a = (rot * Math.PI) / 180; return `polygon(${[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => { const dx = (sx! * w! * R) / 2; const dy = (sy! * h!) / 2; return `${(cx + (dx * Math.cos(a) - dy * Math.sin(a)) / R).toFixed(2)}% ${(cy + dx * Math.sin(a) + dy * Math.cos(a)).toFixed(2)}%` }).join(',')})` }

export function Sun() {
  const ref = useRef<HTMLElement>(null); const p = mustPiece('sun-set')
  useGsap(ref, (el) => {
    if (still()) return
    const t = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 78%', end: 'center 52%', scrub: 0.6 } })
    gsap.utils.toArray<HTMLElement>('.sun__p', el).forEach((e, i) => { const f = PRINTS[i]!.from; t.from(e, { xPercent: f[0] * 1.1, yPercent: f[1] * 0.8, rotate: f[2], ease: 'power2.out', duration: 1 }, i * 0.07) })
  })
  return (
    <section ref={ref} className="sun" id="sun" aria-labelledby="sun-h">
      <div className="sun__in">
        <div className="sun__pic" role="img" aria-label="A model in a yellow cropped hoodie and joggers on a basketball court, put together from torn prints">
          {PRINTS.map((q, i) => <div key={i} className="sun__p" style={{ zIndex: q.z }}><img src={img('prop/sun')} alt="" width={1300} height={1799} loading="lazy" style={{ clipPath: cut(q.box, q.rot), translate: `${q.at[0] * 0.5}% ${q.at[1] * 0.5}%` }} /></div>)}
        </div>
        <div className="sun__say">
          <h2 id="sun-h" className="h-xl">One yellow,<br />head to ankle</h2>
          <p className="lead">{p.words}</p>
          <a href={wear(p.id)} className="btn btn--stitch">{p.name}<span className="num">{naira(p.price)}</span><span className="disc"><Icon name="ne" size={19} /></span></a>
        </div>
        <p className="sun__foot"><b>Èlú, Sun.</b><span>Turning</span><span>grey</span><span>mornings</span><span>yellow.</span></p>
      </div>
    </section>
  )
}
