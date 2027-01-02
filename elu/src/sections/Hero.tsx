import { useEffect, useRef, useState } from 'react'
import { BagButton } from '../components/Nav'
import { Icon } from '../components/Icon'
import { Logo } from '../components/Logo'
import { Motif, type Chart } from '../components/Motif'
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

const FACTS: { n: string; say: string; chart: Chart }[] = [
  { n: String(PIECES.length), say: 'pieces, one label', chart: 'kaftan' },
  { n: '3 days', say: 'to cut and sew a kaftan', chart: 'needle' },
  { n: '₦150k', say: 'and delivery is free', chart: 'truck' },
]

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
        <a className="hero__try" href="#fitting">
          <span className="notch notch--tr" style={{ '--nb': 'var(--ground)' } as React.CSSProperties}><span className="round"><Icon name="ne" size={22} /></span></span>
          <span className="hero__tags"><span className="pill">New</span><span className="pill pill--on">Fitting room</span></span>
          <p>Tap an outfit and a real person puts it on, from the hem up.</p>
          <span className="hero__trypic" style={{ background: mustPiece('agbada').ground }}><img src={img('look/agbada')} alt="" width={1200} height={1800} /><span className="notch notch--bl" style={{ '--nb': 'var(--sheet-2)' } as React.CSSProperties}><b>Try it on<br />somebody</b></span></span>
        </a>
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

/** Three facts on a tilted stack of cards. The bar is the timer; tap to go on. */
function Facts() {
  const [at, setAt] = useState(0); const ref = useRef<HTMLButtonElement>(null); const [live, setLive] = useState(false)
  useSeen(ref, setLive)
  useEffect(() => { if (!live || still()) return; const id = window.setTimeout(() => setAt((a) => (a + 1) % FACTS.length), 5200); return () => window.clearTimeout(id) }, [at, live])
  const f = FACTS[at]!
  return (
    <button ref={ref} type="button" className="facts" onClick={() => setAt((at + 1) % FACTS.length)} aria-label={`${FACTS.map((x) => `${x.n} ${x.say}`).join('. ')}. Next fact`}>
      <span className="facts__deck" aria-hidden="true">
        <i /><i />
        <span className="facts__card">
          <span className="facts__top"><span className="facts__dots">{FACTS.map((_, i) => <i key={i} data-on={i === at} />)}</span><b key={at} className="num">{f.n}</b></span>
          <Motif chart={f.chart} size="100%" />
          <span className="facts__bar"><i key={at} data-run={live} /></span>
          <span className="facts__say">{f.say}</span>
        </span>
      </span>
    </button>
  )
}
