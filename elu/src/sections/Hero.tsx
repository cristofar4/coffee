import { useEffect, useRef, useState } from 'react'
import { BagButton } from '../components/Nav'
import { Icon } from '../components/Icon'
import { Logo } from '../components/Logo'
import { Toggle } from '../components/Toggle'
import { PIECES, img, mustPiece } from '../data/pieces'
import { naira } from '../lib/money'
import { still, useSeen } from '../lib/motion'
import { wear } from '../lib/route'
import '../styles/hero.css'

const TABS = [
  { id: 'knit', tab: 'Knits', title: <>Soft today,<br />softer next year</>, text: 'Brushed cotton knits in four oranges. They get better every time you wash them.', list: ['ember-knit', 'check-knit', 'cable-knit'], spots: [{ x: 56, y: 27, id: 'ember-knit', label: 'Ember knit' }] },
  { id: 'denim', tab: 'Denim', title: <>Blue that<br />keeps changing</>, text: 'Raw, washed and powder denim. Yours will fade where you bend, not where we decide.', list: ['tie-jean', 'crop-jacket', 'powder-set'], spots: [{ x: 50, y: 32, id: 'tie-jean', label: 'Washed' }, { x: 8, y: 42, id: 'crop-jacket', label: 'Raw' }] },
  { id: 'kaftan', tab: 'Kaftans', title: <>Half a day<br />for one pocket</>, text: 'Every stitch on that pocket is counted by hand before the shirt is even cut.', list: ['sky', 'royal', 'lagoon'], spots: [{ x: 42, y: 50, id: 'sky', label: 'Sky kaftan' }] },
] as const

/** a fact, and the photographs behind it. Three days of work get one photo each. */
const FACTS: { n: string; say: string; shots: { pic: string; tag?: string }[] }[] = [
  { n: '3 days', say: 'to cut and sew a kaftan', shots: [{ pic: 'step/cut', tag: 'Day 1: cut' }, { pic: 'step/sew', tag: 'Day 2: sew' }, { pic: 'step/press', tag: 'Day 3: press' }] },
  { n: String(PIECES.length), say: 'pieces, one label', shots: [{ pic: 'step/rail' }] },
  { n: '₦150k', say: 'and delivery is free', shots: [{ pic: 'step/box' }] },
]
const REEL = FACTS.flatMap((f, fact) => f.shots.map((_, shot) => ({ fact, shot, ms: f.shots.length > 1 ? 3200 : 5200 })))
/** not only kaftans: what the small fitting-room box puts on by itself */
const TRYING = [{ pic: 'stand/agbada', id: 'agbada' }, { pic: 'stand/patch-set-2', id: 'patch-set' }, { pic: 'stand/mango-sweat', id: 'mango-sweat' }, { pic: 'stand/straight-jean', id: 'straight-jean' }]

export function Hero({ onMenu }: { onMenu: () => void }) {
  return (
    <section className="hero" id="top" aria-label="Èlú">
      <div className="hero__frame">
        <div className="hero__main">
          <header className="hero__bar"><Logo size={36} /><div><Toggle size={46} /><button type="button" className="hero__menu" onClick={onMenu}><span>Menu</span><Icon name="grid" size={20} /></button></div></header>
          <h1 className="hero__h" aria-label="Èlú, dressing Lagos from hem to head">
            <span className="hl hl--1" aria-hidden="true">Èlú<span className="rings"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="57" /><circle cx="60" cy="60" r="48" /><circle cx="60" cy="60" r="39" /><circle cx="60" cy="60" r="30" /></svg><img src={img('face/him')} alt="" width={260} height={260} /></span></span>
            <span className="hl hl--2" aria-hidden="true"><svg className="hl__arrow" viewBox="0 0 200 24" preserveAspectRatio="xMaxYMid slice"><path className="st" d="M-400 12H190" /><path d="M180 3l11 9-11 9" /></svg>Dressing</span>
            <span className="hl hl--3" aria-hidden="true"><span className="hl__pill">Lagos<svg><rect x="1.500" y="1.500" rx="999" ry="999" /></svg></span><sup className="num">{PIECES.length}</sup></span>
            <span className="hl hl--4" aria-hidden="true">From hem<small>Cut, dyed and<br />sewn in Yaba</small></span>
            <span className="hl hl--5" aria-hidden="true"><small>Sizes S<br />to XXL</small>to head</span>
          </h1>
          <div className="hero__cta"><a href="#shop" className="btn btn--stitch">Shop clothes<span className="disc"><Icon name="ne" size={19} /></span></a><a href="#fitting" className="btn btn--sheet">Fitting room<span className="disc"><Icon name="ne" size={19} /></span></a></div>
        </div>
        <Window />
        <Facts />
        <Try />
      </div>
    </section>
  )
}

function Window() {
  const [at, setAt] = useState(0); const [prev, setPrev] = useState<number | null>(null); const [open, setOpen] = useState(true); const [row, setRow] = useState(0)
  // the first photo has the line to itself; the other two come once the page is up, or when somebody reaches for a tab
  const [rest, setRest] = useState(false)
  useEffect(() => { let t = 0; const soon = () => { t = window.setTimeout(() => setRest(true), 900) }; if (document.readyState === 'complete') soon(); else window.addEventListener('load', soon, { once: true }); return () => { window.clearTimeout(t); window.removeEventListener('load', soon) } }, [])
  const t = TABS[at]!
  const show = (i: number) => { if (i === at) return; setPrev(at); setAt(i); setRow(0) }
  return (
    <div className="win">
      {TABS.map((x, i) => <img key={x.id} className="win__pic" data-on={i === at} data-under={i === prev} src={!i || rest || i === at ? img(`prop/hero-${x.id}`) : undefined} alt={i === at ? `${x.tab} by Èlú, close up` : ''} width={1500} height={1170} {...(i ? { loading: 'lazy' as const } : { fetchPriority: 'high' as const })} />)}
      <div className="win__bar"><a href="#find" className="win__find" aria-label="Search clothes"><Icon name="search" size={19} w={2.2} /></a><BagButton className="bagbtn--glass" /></div>
      {t.spots.map((s) => <a key={`${t.id}${s.id}`} href={wear(s.id)} className="spot" style={{ left: `${s.x}%`, top: `${s.y}%` }}><b>{s.label}</b><i /></a>)}
      <div className="win__list" data-open={open}>
        <button type="button" className="win__x" aria-expanded={open} aria-label={open ? 'Hide the list' : 'Show the list'} onClick={() => setOpen(!open)}><Icon name="x" size={17} w={2.4} /></button>
        <ul inert={!open}>
          {t.list.map((id, i) => { const p = mustPiece(id); return (
            <li key={id} data-on={row === i} onPointerEnter={() => setRow(i)} onFocus={() => setRow(i)}>
              <a href={wear(id)}><i style={{ background: p.dye }} /><b>{p.name}</b><span><Icon name={row === i ? 'ne' : 'right'} size={16} w={2.2} /></span></a>
              <div><p>{p.gets} in {p.cloth.toLowerCase()}, {naira(p.price)}</p></div>
            </li>) })}
        </ul>
      </div>
      <div className="win__say">
        <div role="tablist" aria-label="Look at" onPointerEnter={() => setRest(true)} onFocus={() => setRest(true)}>{TABS.map((x, i) => <button key={x.id} type="button" role="tab" aria-selected={i === at} onClick={() => show(i)}>{x.tab}</button>)}</div>
        <div className="win__text" role="tabpanel" key={t.id}><h2>{t.title}</h2><p>{t.text}</p></div>
      </div>
    </div>
  )
}

/** A deck of photographs. The bar is the timer; tap to go on. When a card is done it goes to the back of the deck. */
function Facts() {
  const [{ at, left }, set] = useState({ at: 0, left: -1 }); const ref = useRef<HTMLButtonElement>(null); const [live, setLive] = useState(false)
  useSeen(ref, setLive)
  const next = () => set((o) => { const n = (o.at + 1) % REEL.length; return { at: n, left: REEL[n]!.fact === REEL[o.at]!.fact ? -1 : REEL[o.at]!.fact } })
  const now = REEL[at]!
  useEffect(() => { if (!live || still()) return; const id = window.setTimeout(next, now.ms); return () => window.clearTimeout(id) }, [at, live, now.ms])
  return (
    <button ref={ref} type="button" className="facts" onClick={next} aria-label={`${FACTS.map((x) => `${x.n} ${x.say}`).join('. ')}. Next picture`}>
      <span className="facts__deck" aria-hidden="true">
        {FACTS.map((f, k) => {
          const pos = (k - now.fact + FACTS.length) % FACTS.length; const shot = pos === 0 ? now.shot : k === left ? f.shots.length - 1 : 0
          return (
            <span key={f.n} className="fc" data-pos={pos} data-left={k === left}>
              <span className="fc__top"><span className="fc__dots">{FACTS.map((_, i) => <i key={i} data-on={i === k} />)}</span><b className="num">{f.n}</b></span>
              <span className="fc__pic">{f.shots.map((x, i) => <span key={x.pic} data-on={i <= shot}><img src={img(x.pic)} alt="" width={1000} height={1000} loading="lazy" />{x.tag && <em>{x.tag}</em>}</span>)}</span>
              <span className="fc__bar" style={{ '--ms': `${now.ms}ms` } as React.CSSProperties}>{f.shots.map((x, i) => <i key={x.pic} data-s={k === left ? 'done' : pos || i > shot ? 'wait' : i < shot ? 'done' : live ? 'run' : 'hold'}><u /></i>)}</span>
              <span className="fc__say">{f.say}</span>
            </span>)
        })}
      </span>
    </button>
  )
}

/** The door to the fitting room: somebody is already changing in there. */
function Try() {
  const [{ at, was }, set] = useState({ at: 0, was: -1 }); const ref = useRef<HTMLAnchorElement>(null); const [live, setLive] = useState(false)
  useSeen(ref, setLive)
  useEffect(() => { if (!live || still()) return; const id = window.setTimeout(() => set((o) => ({ at: (o.at + 1) % TRYING.length, was: o.at })), 2900); return () => window.clearTimeout(id) }, [at, live])
  return (
    <a ref={ref} className="hero__try" href="#fitting">
      <span className="notch notch--tr" style={{ '--nb': 'var(--ground)' } as React.CSSProperties}><span className="round"><Icon name="ne" size={22} /></span></span>
      <span className="hero__tags"><span className="pill">New</span><span className="pill pill--on">Fitting room</span></span>
      <p>Kaftan, jeans or a sweatshirt. Tap one and a real person puts it on.</p>
      <span className="hero__trypic">
        {TRYING.map((t, i) => <span key={t.id} className="hero__who" data-on={i === at} data-under={i === was} style={{ background: mustPiece(t.id).ground }}>{(i === at || i === was || i === (at + 1) % TRYING.length) && <img src={img(t.pic)} alt="" width={720} height={1080} loading="lazy" />}</span>)}
        <span className="notch notch--bl" style={{ '--nb': 'var(--sheet-2)' } as React.CSSProperties}><b>Try it on<br />somebody</b></span>
      </span>
    </a>
  )
}
