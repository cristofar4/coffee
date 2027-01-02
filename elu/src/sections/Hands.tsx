import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Icon } from '../components/Icon'
import { cardPic, img, mustPiece } from '../data/pieces'
import { naira } from '../lib/money'
import { gsap, still, useGsap } from '../lib/motion'
import { wear } from '../lib/route'
import '../styles/hands.css'

/** four folded pairs in the hands, four rows in the list, top to bottom */
const ROWS = ['denim-dress', 'crop-jacket', 'flare-jean', 'tie-jean'].map(mustPiece)
const SHORT = ['Shirt dress', 'Cropped jacket', 'Flare jean', 'Tie-waist jean']
const YEARS = 2
export const perWear = (price: number, week: number) => price / (week * 52 * YEARS)

export function Hands() {
  const ref = useRef<HTMLElement>(null); const [hot, setHot] = useState<number | null>(null)
  useGsap(ref, (el) => {
    if (still()) return
    const q = gsap.utils.selector(el)
    gsap.timeline({ scrollTrigger: { trigger: q('.hold')[0], start: 'top 92%', end: 'top 22%', scrub: 0.5 } })
      .from(q('.hold__l'), { xPercent: -62, yPercent: 22, ease: 'power2.out', duration: 1 }, 0).from(q('.hold__r'), { xPercent: 62, yPercent: 22, ease: 'power2.out', duration: 1 }, 0)
      .from(q('.hold__pile'), { yPercent: -58, ease: 'power2.in', duration: 0.8 }, 0.2).from(q('.hold__pile img'), { yPercent: (i: number) => -14 * (3 - i), ease: 'bounce.out', duration: 0.5 }, 0.7)
  })
  return (
    <section ref={ref} className="sec hands" id="hands" aria-labelledby="hands-h">
      <div className="wrap hands__in">
        <div className="hands__side">
          <h2 id="hands-h" className="h-l">We fold it.<br />You carry it for years.</h2>
          <p className="lead">Good denim is cheap if you wear it enough. Press the lines to turn prices into what you really pay each time you put it on.</p>
          <Ledger hot={hot} setHot={setHot} />
        </div>
        <div className="hold" data-hot={hot ?? undefined}>
          <span className="hold__name" aria-hidden="true">Èlú</span>
          <div className="hold__set">
            <img className="hold__l" src={img('prop/arm-l')} alt="" width={1180} height={1022} loading="lazy" /><img className="hold__r" src={img('prop/arm-r')} alt="" width={1056} height={1156} loading="lazy" />
            <div className="hold__pile" role="img" aria-label="Two hands carrying four folded pieces of denim">
              {[4, 3, 2, 1].map((n) => <img key={n} className="hold__j" data-i={n - 1} data-on={hot === n - 1} data-up={hot !== null && n - 1 < hot} src={img(`prop/jean${n}`)} alt="" width={1097} height={708} loading="lazy" />)}
              {ROWS.map((p, i) => <a key={p.id} className="hold__hit" data-i={i} href={wear(p.id)} aria-label={`${p.name}, ${naira(p.price)}`} onPointerEnter={() => setHot(i)} onPointerLeave={() => setHot(null)} onFocus={() => setHot(i)} onBlur={() => setHot(null)} />)}
            </div>
          </div>
          <p className="hold__foot">{hot === null ? 'Folded by hand, carried to your door' : `${ROWS[hot]!.name}, ${naira(ROWS[hot]!.price)}`}</p>
        </div>
      </div>
    </section>
  )
}

const ROW = 58; const GAP = 8; const DISC = 46; const TALL = 4 * ROW + 3 * GAP
/** A list that lets go of its rows: they shrink to buttons, fly off, land, and grow into bars. */
function Ledger({ hot, setHot }: { hot: number | null; setHot: (i: number | null) => void }) {
  const [bars, setBars] = useState(false); const [week, setWeek] = useState(2); const box = useRef<HTMLDivElement>(null); const tl = useRef<gsap.core.Timeline | null>(null); const first = useRef(true); const mode = useRef(false)
  const cost = ROWS.map((p) => perWear(p.price, week)); const mean = cost.reduce((a, b) => a + b, 0) / cost.length; const all = [...cost, mean]; const top = Math.max(...ROWS.map((p) => perWear(p.price, 1)))
  // one scale for every setting of the stepper, so the bars really shrink when you wear it more
  const PLOT = TALL - 30; const k = (v: number) => Math.max(DISC, (v / (top / 1.6)) * PLOT)
  const rect = (i: number, as: 'row' | 'bar', W: number) => { if (as === 'row') return i < 4 ? { x: 0, y: i * (ROW + GAP), width: W, height: ROW } : { x: W / 2 - 4, y: 3 * (ROW + GAP) + 10, width: 8, height: 8 }; const slot = W / 5; const h = Math.min(PLOT, k(all[i]!)); return { x: slot * i + (slot - DISC) / 2, y: TALL - h, width: DISC, height: h } }
  const items = () => [...box.current!.querySelectorAll<HTMLElement>('.led__i')]
  useLayoutEffect(() => {
    const el = box.current!; const set = () => { if (tl.current?.isActive()) return; items().forEach((e, i) => { const r = rect(i, mode.current ? 'bar' : 'row', el.clientWidth); gsap.set(e, { ...r, borderRadius: mode.current ? DISC / 2 : 20, opacity: !mode.current && i === 4 ? 0 : 1 }); gsap.set(e.querySelector('.led__meta'), { autoAlpha: mode.current ? 0 : 1 }); gsap.set(e.querySelector('.led__cap'), { autoAlpha: mode.current ? 1 : 0 }) }) }
    set(); const ro = new ResizeObserver(set); ro.observe(el); return () => ro.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [week])
  useEffect(() => {
    if (first.current) { first.current = false; return }
    const el = box.current!; const W = el.clientWidth; const E = items(); mode.current = bars; tl.current?.kill(); const t = gsap.timeline(); tl.current = t; const quick = still()
    const back = bars ? [3, 2, 1, 0] : [0, 1, 2, 3, 4]
    if (quick) { E.forEach((e, i) => { gsap.set(e, { ...rect(i, bars ? 'bar' : 'row', W), borderRadius: bars ? DISC / 2 : 20, opacity: !bars && i === 4 ? 0 : 1 }); gsap.set(e.querySelector('.led__meta'), { autoAlpha: bars ? 0 : 1 }); gsap.set(e.querySelector('.led__cap'), { autoAlpha: bars ? 1 : 0 }) }); return }
    if (bars) {
      back.forEach((i, n) => { const e = E[i]!; const r = rect(i, 'row', W); const b = rect(i, 'bar', W); const at = n * 0.075; const mid = { x: W * (0.18 + 0.62 * ((i * 0.618) % 1)), y: TALL * (0.08 + 0.66 * ((i * 0.38 + 0.2) % 1)) }
        t.to(e.querySelector('.led__meta'), { autoAlpha: 0, filter: 'blur(5px)', duration: 0.2 }, at).to(e, { x: W / 2 - DISC / 2 + (n - 1.5) * 10, y: r.y + (ROW - DISC) / 2, width: DISC, height: DISC, borderRadius: DISC / 2, duration: 0.42, ease: 'power3.inOut' }, at)
          .to(e, { x: mid.x, y: mid.y, duration: 0.34, ease: 'power1.in' }, at + 0.38).to(e, { x: b.x, y: b.y, duration: 0.5, ease: 'back.out(1.6)' }, at + 0.7).to(e, { height: b.height, duration: 0.55, ease: 'back.out(1.25)' }, at + 1.05).to(e.querySelector('.led__cap'), { autoAlpha: 1, duration: 0.3 }, at + 1.3) })
      const x = E[4]!; const b = rect(4, 'bar', W); t.set(x, { x: W / 2, y: TALL * 0.62, width: 10, height: 10, borderRadius: DISC / 2, opacity: 1 }, 0.4).to(x, { width: DISC, height: DISC, x: W * 0.72, y: TALL * 0.2, duration: 0.4, ease: 'power2.out' }, 0.42).to(x, { x: b.x, y: b.y, duration: 0.4, ease: 'back.out(1.5)' }, 0.85).to(x, { height: b.height, duration: 0.55, ease: 'back.out(1.25)' }, 1.15).to(x.querySelector('.led__cap'), { autoAlpha: 1, duration: 0.3 }, 1.45)
    } else {
      E.forEach((e, i) => { const r = rect(i, 'row', W); const at = i * 0.06; t.to(e.querySelector('.led__cap'), { autoAlpha: 0, duration: 0.15 }, 0).to(e, { height: DISC, duration: 0.3, ease: 'power3.in' }, at)
        if (i === 4) { t.to(e, { x: W / 2, y: TALL * 0.7, width: 8, height: 8, opacity: 0, duration: 0.35, ease: 'power2.in' }, at + 0.3); return }
        t.to(e, { x: W / 2 - DISC / 2, y: r.y + (ROW - DISC) / 2, duration: 0.45, ease: 'power3.inOut' }, at + 0.28).to(e, { ...r, borderRadius: 20, duration: 0.5, ease: 'back.out(1.2)' }, at + 0.7).fromTo(e.querySelector('.led__meta'), { autoAlpha: 0, filter: 'blur(5px)' }, { autoAlpha: 1, filter: 'blur(0px)', duration: 0.3 }, at + 0.92) })
    }
    return () => { t.kill() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bars])
  return (
    <div className="led" data-bars={bars}>
      <div className="led__bar">
        <button type="button" className="led__flip" aria-pressed={bars} aria-label={bars ? 'Show as a list' : 'Show as bars'} onClick={() => setBars(!bars)}><span className="led__ico" aria-hidden="true"><i /><i /><i /></span><Icon name="down" size={14} w={2.4} /></button>
        <div className="led__week" role="group" aria-label="Days a week you wear it"><button type="button" aria-label="Wear it less" disabled={week <= 1} onClick={() => setWeek(week - 1)}><Icon name="minus" size={16} w={2.4} /></button><span aria-live="polite"><b className="num">{week}</b> {week === 1 ? 'day' : 'days'} a week</span><button type="button" aria-label="Wear it more" disabled={week >= 7} onClick={() => setWeek(week + 1)}><Icon name="plus" size={16} w={2.4} /></button></div>
      </div>
      <div ref={box} className="led__box" style={{ height: TALL }} role="group" aria-label={bars ? 'Cost per wear, as bars' : 'Denim prices'}>
        {ROWS.map((p, i) => (
          <a key={p.id} href={wear(p.id)} className="led__i" data-on={hot === i} onPointerEnter={() => setHot(i)} onPointerLeave={() => setHot(null)} onFocus={() => setHot(i)} onBlur={() => setHot(null)} aria-label={`${p.name}, ${naira(p.price)}, ${naira(cost[i]!)} a wear`}>
            <span className="led__cap num">{naira(cost[i]!)}</span><img src={cardPic(p)} alt="" width={640} height={800} loading="lazy" /><span className="led__meta"><em>{SHORT[i]}</em><b className="num">{naira(p.price)}</b><small className="num">{naira(cost[i]!)} a wear</small></span>
          </a>))}
        <span className="led__i led__i--mean" aria-hidden="true"><span className="led__cap num">{naira(mean)}</span><i className="led__avg">avg</i><span className="led__meta" /></span>
      </div>
      <p className="led__foot"><span>{bars ? 'What one wear costs' : 'Price'}</span><b>{bars ? `worn ${week} ${week === 1 ? 'day' : 'days'} a week for ${YEARS} years` : 'and what it comes to each time'}</b></p>
    </div>
  )
}
