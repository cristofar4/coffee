import { useEffect, useRef, useState } from 'react'
import { Icon } from '../components/Icon'
import { img, mustPiece } from '../data/pieces'
import { naira } from '../lib/money'
import { STEPS, STEP_MS, ZONES, countOf, stepAt, useShop } from '../lib/shop'
import '../styles/order.css'

const SHOTS = [{ pic: 'step/press', alt: 'A hand ironing white cloth on a long table' }, { pic: 'step/tailor', alt: 'A tailor leaning over dark cloth with big scissors' }, { pic: 'step/sew', alt: 'A tailor guiding cloth through a sewing machine' }, { pic: 'step/ride', alt: 'A motorbike rider in Lagos traffic' }, { pic: 'step/box', alt: 'A parcel passing from one pair of hands to another' }]
export default function OrderPage() {
  const o = useShop((s) => s.order); const [now, setNow] = useState(Date.now()); const line = useRef<HTMLDivElement>(null)
  const step = o ? stepAt(o, now) : 0; const over = step === STEPS.length - 1
  useEffect(() => {
    if (!o) return; let raf = 0; let last = -1
    const f = () => { const t = Date.now(); const p = Math.min(1, (t - o.placedAt) / (STEP_MS * (STEPS.length - 1))); line.current?.style.setProperty('--p', p.toFixed(4)); const s = stepAt(o, t); if (s !== last) { last = s; setNow(t) } if (p < 1) raf = requestAnimationFrame(f) }
    f(); return () => cancelAnimationFrame(raf)
  }, [o])
  if (!o) return <div className="or or--none"><div><img src={img('step/cut')} alt="" width={1000} height={1000} /><h1 className="h-l">No order on the table</h1><p className="lead">When you place one, you can watch it being made here.</p><a href="#shop" className="btn">See all clothes<span className="disc"><Icon name="ne" size={19} w={2.2} /></span></a></div></div>
  const zone = ZONES.find((z) => z.id === o.zone)!; const first = o.name.split(' ')[0]!
  const say = [['It is on the table', `We have your order, ${first}. Someone is ironing the cloth.`], ['Cutting now', 'Chalk lines first, then the big scissors.'], ['Under the needle', 'Seams, buttons, then a hot press.'], ['On the road', `The rider is heading to ${zone.id === 'nigeria' ? 'your city' : zone.name}.`], ['It is yours now', o.pay === 'door' ? 'Pay the rider, then put it on.' : 'Open the parcel, then put it on.']][step]!
  return (
    <div className="or">
      <div className="or__in">
        <div className="or__art"><span>{step > 0 && <img src={img(SHOTS[step - 1]!.pic)} alt="" width={1000} height={1000} />}<img key={step} className="or__now" src={img(SHOTS[step]!.pic)} alt={SHOTS[step]!.alt} width={1000} height={1000} /></span></div>
        <div className="or__say" aria-live="polite"><p className="num">{o.id}</p><h1 key={step} className="h-xl">{say[0]}</h1><p className="lead">{say[1]}</p>{over && <p className="or__next"><a href="#talk" className="btn btn--stitch">Say how it fits<span className="disc"><Icon name="ne" size={19} w={2.2} /></span></a><a href="#shop" className="btn btn--line btn--plain">Order something else</a></p>}</div>
        <div ref={line} className="or__line" data-over={over} role="progressbar" aria-label="Order progress" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1} aria-valuetext={STEPS[step]}>
          <i className="or__thread" /><svg className="or__needle" viewBox="0 0 92 22" width="74" height="18" aria-hidden="true"><path d="M2 11 74 6.500c8-.500 16 1.500 16 4.500s-8 5-16 4.500L2 11Z" /></svg>
          <ol>{STEPS.map((s, i) => <li key={s} data-on={i <= step} data-now={i === step}><svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true"><circle cx="30" cy="30" r="27" className="or__btn" /><circle cx="30" cy="30" r="20" className="or__dip" /><g className="or__holes"><circle cx="23" cy="23" r="3.600" /><circle cx="37" cy="23" r="3.600" /><circle cx="23" cy="37" r="3.600" /><circle cx="37" cy="37" r="3.600" /></g><path className="or__sew" d="M23 23 37 37M37 23 23 37" pathLength={1} /></svg><span>{s}</span></li>)}</ol>
        </div>
        <div className="or__bill">
          <ul>{o.lines.map((l) => { const p = mustPiece(l.id); return <li key={l.key}><img src={img(`thumb/${p.pics[0]}`)} alt="" width={300} height={375} style={{ background: l.custom?.dye ?? p.ground }} /><span><b>{p.name}{l.qty > 1 ? ` × ${l.qty}` : ''}</b><em>Size {l.size}</em></span></li> })}</ul>
          <dl><div><dt>Going to</dt><dd>{o.address}<br />{zone.name}</dd></div><div><dt>Ask for</dt><dd>{o.name}<br /><span className="num">{o.phone}</span></dd></div><div><dt>{o.pay === 'door' ? 'Pay at the door' : 'Pay by transfer'}</dt><dd className="num">{naira(o.total)}<br />{countOf(o.lines)} {countOf(o.lines) === 1 ? 'piece' : 'pieces'}, delivery {o.delivery ? naira(o.delivery) : 'free'}</dd></div></dl>
          <p className="small">Practice order: one minute here stands for the real days of cutting and sewing. Nothing is charged or sent.</p>
        </div>
      </div>
    </div>
  )
}
