import { useRef } from 'react'
import { Icon } from '../components/Icon'
import { img, mustPiece } from '../data/pieces'
import { naira } from '../lib/money'
import { gsap, still, useGsap } from '../lib/motion'
import { wear } from '../lib/route'
import '../styles/denim.css'

export function Denim() {
  const ref = useRef<HTMLElement>(null)
  useGsap(ref, (el) => {
    if (still()) return
    const q = gsap.utils.selector(el)
    gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%', end: 'top top', scrub: true } })
      .from(q('.den__stack'), { xPercent: -46, ease: 'power2.out', duration: 1 }, 0).from(q('.den__her'), { x: 160, ease: 'power2.out', duration: 1 }, 0)
    // the letters are let out as you scroll, like a waistband; the person standing in the middle is the I
    gsap.fromTo(q('.den__word'), { '--w': 50 }, { '--w': 112, ease: 'none', scrollTrigger: { trigger: el, start: 'top 40%', end: 'bottom bottom', scrub: 0.4 } })
  })
  const tag = (id: string, cls: string) => { const p = mustPiece(id); return <a href={wear(id)} className={`tagpill ${cls}`}><i /><span><b>{p.name}</b><em className="num">{naira(p.price)}</em></span><Icon name="ne" size={17} w={2.2} /></a> }
  return (
    <section ref={ref} className="den" id="denim" aria-labelledby="den-h">
      <div className="den__pin">
        <p className="den__by" aria-hidden="true">Èlú</p>
        <h2 id="den-h" className="den__word" aria-label="Denim"><span aria-hidden="true">Den</span><span aria-hidden="true">m</span></h2>
        <p className="den__line">Blue that remembers you</p>
        <div className="den__stack"><img src={img('prop/jeans')} alt="A folded stack of four pairs of jeans, taller than the person beside it" width={1276} height={824} loading="lazy" /><img className="mir" src={img('prop/jeans')} alt="" width={1276} height={824} loading="lazy" /></div>
        <div className="den__her"><img src={img('prop/braids')} alt="A woman with long braids flying, in the cropped denim jacket" width={851} height={1700} loading="lazy" /><img className="mir" src={img('prop/braids')} alt="" width={851} height={1700} loading="lazy" />{tag('crop-jacket', 'den__t1')}</div>
        {tag('tie-jean', 'den__t2')}
        <a href="#shop-denim" className="btn den__go">All denim<span className="disc"><Icon name="ne" size={19} /></span></a>
      </div>
    </section>
  )
}
