import { useEffect, useRef } from 'react'
import { Icon } from '../components/Icon'
import { img, mustPiece } from '../data/pieces'
import { naira } from '../lib/money'
import { gsap, still, useGsap } from '../lib/motion'
import { wear } from '../lib/route'
import '../styles/fight.css'

const COATS = ['cape-coat', 'wrap-coat', 'trench'].map(mustPiece)
export function Fight() {
  const ref = useRef<HTMLElement>(null)
  // wide screens start as the fallen poster and stand up; upright phones start standing and lie down to fill the screen
  useGsap(ref, (el) => {
    const q = gsap.utils.selector(el); const mm = gsap.matchMedia()
    const tl = (from: gsap.TweenVars, to: gsap.TweenVars) => { const t = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true } }); t.fromTo(q('.fight__turn'), from, { ...to, duration: 1, ease: 'power2.inOut' }, 0.06).fromTo(q('.fight__one'), { yPercent: 6 }, { yPercent: 0, duration: 1, ease: 'none' }, 0).fromTo(q('.fight__say'), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.28 }, 0.86).to({}, { duration: 0.18 }) }
    if (still()) return
    // whichever way the word lies, all five letters fit
    const word = () => (q('.fight__w')[0] as HTMLElement).offsetWidth
    mm.add('(min-width: 861px), (orientation: landscape)', () => tl({ rotate: 90, scale: () => (innerHeight * 0.84) / word(), y: 30 }, { rotate: 0, scale: 1, y: 0 }))
    // on a phone the standing word ends between the bar at the top and the list of coats
    const foot = () => (q('.fight__say')[0] as HTMLElement).offsetHeight - 78
    mm.add('(max-width: 860px) and (orientation: portrait)', () => tl({ rotate: 0, scale: () => (innerWidth * 0.9) / word(), y: 0 }, { rotate: 90, scale: () => (innerHeight - 92 - foot()) / word(), y: () => (92 - foot()) / 2 }))
    return () => mm.revert()
  })
  return (
    <section ref={ref} className="fight" id="fight" aria-labelledby="fight-h">
      <div className="fight__pin">
        <div className="fight__turn" aria-hidden="true"><span className="fight__glow" /><span className="fight__w">Fight</span><img className="fight__one" src={img('prop/cape')} alt="" width={1700} height={1587} loading="lazy" /><span className="fight__w fight__w--ghost">Fight</span></div>
        <Dust />
        <div className="fight__say">
          <h2 id="fight-h" className="h-l"><span className="sr">Fight </span>the harmattan</h2>
          <p>Coats for dry cold mornings, night flights, and offices with the AC on full.</p>
          <ul>{COATS.map((p) => <li key={p.id}><a href={wear(p.id)}><b>{p.name}</b><span className="num">{naira(p.price)}</span><Icon name="ne" size={18} w={2.1} /></a></li>)}</ul>
        </div>
      </div>
    </section>
  )
}
/** harmattan dust, blowing in from the north-east */
function Dust() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current!; const c = cv.getContext('2d')!; let raf = 0; const n = 110; const D = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), z: 0.25 + Math.random() ** 2, p: Math.random() * 7 }))
    const size = () => { const r = cv.getBoundingClientRect(); cv.width = Math.max(1, r.width); cv.height = Math.max(1, r.height) }
    const draw = (t: number) => { const w = cv.width; const h = cv.height; c.clearRect(0, 0, w, h); for (const d of D) { d.x -= 0.0011 * d.z; d.y += 0.00032 * d.z + Math.sin(t / 900 + d.p) * 0.00016; if (d.x < -0.02) { d.x = 1.02; d.y = Math.random() } if (d.y > 1.02) d.y = -0.02; c.globalAlpha = 0.1 + d.z * 0.34; c.fillStyle = d.p > 5 ? '#f0c08a' : '#dfe4f2'; c.beginPath(); c.ellipse(d.x * w, d.y * h, 0.7 + d.z * 2, 0.5 + d.z * 0.9, -0.3, 0, 7); c.fill() } }
    const run = (t: number) => { draw(t); raf = requestAnimationFrame(run) }; size(); draw(0)
    const io = new IntersectionObserver((e) => { cancelAnimationFrame(raf); if (e[e.length - 1]!.isIntersecting && !still()) raf = requestAnimationFrame(run) }); io.observe(cv); window.addEventListener('resize', size)
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('resize', size) }
  }, [])
  return <canvas ref={ref} className="fight__dust" aria-hidden="true" />
}
