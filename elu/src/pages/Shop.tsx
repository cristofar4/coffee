import { useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Icon } from '../components/Icon'
import { PieceCard } from '../components/PieceCard'
import { Platform } from '../components/Platform'
import { Stack } from '../components/Stack'
import { CATS, PIECES, SIZES, catName, type Cat } from '../data/pieces'
import { FASTEST, FLOOR, OPEN, SLOWEST, TOP, UNDER, apply, extras, type Filter, type Sort, type Weight } from '../lib/filter'
import { naira } from '../lib/money'
import { still } from '../lib/motion'
import { parse } from '../lib/route'
import { seek } from '../lib/seek'
import '../styles/shop.css'

/** going to look at a piece and coming back must not lose your place */
const kept: { f: Filter | null; y: number; cat: Cat | undefined } = { f: null, y: 0, cat: undefined }
const TABS: { id: Filter['tab']; name: string }[] = [{ id: 'all', name: 'Everything' }, { id: 'new', name: 'New in' }, { id: 'under', name: `Under ${naira(UNDER)}` }]
const WEIGHTS: { id: Weight; name: string }[] = [{ id: 'any', name: 'Any' }, { id: 'light', name: 'Light' }, { id: 'middle', name: 'Medium' }, { id: 'heavy', name: 'Heavy' }]
const SORTS: { id: Sort; name: string }[] = [{ id: 'new', name: 'New first' }, { id: 'low', name: 'Lowest price' }, { id: 'high', name: 'Highest price' }, { id: 'fast', name: 'Ready soonest' }]

const TRY = ['a wedding', 'normal jeans', 'casual Friday', 'something blue', 'the gym']

type VT = Document & { startViewTransition?: (f: () => void) => { ready: Promise<void>; finished: Promise<void> } }

export default function Shop({ cat, back }: { cat?: Cat | undefined; back: boolean }) {
  const [f, setF] = useState<Filter>(() => { const q = seek.peek(); if (q) return { ...OPEN, q }; if (back && kept.f && kept.cat === cat) return kept.f; return { ...OPEN, cat: cat ?? 'all' } })
  const [more, setMore] = useState(false); const list = useMemo(() => apply(f), [f]); const grid = useRef<HTMLDivElement>(null)
  // cards that stay glide to their new place, the others fade
  const set = (patch: Partial<Filter>) => { const run = () => setF((old) => ({ ...old, ...patch })); const d = document as VT; if (d.startViewTransition && !still() && !document.hidden) { const t = d.startViewTransition(() => flushSync(run)); /* pressing fast cuts the last glide short, and that is fine */ t.ready.catch(() => undefined); t.finished.catch(() => undefined) } else run() }
  useEffect(() => { kept.f = f; kept.cat = cat }, [f, cat])
  useEffect(() => seek.clear(), [])
  useEffect(() => { if (back && kept.y) window.scrollTo(0, kept.y); else if (f.q) grid.current?.scrollIntoView(); const s = () => { if (parse(window.location.hash).page === 'shop') kept.y = window.scrollY }; /* not the jump to the top of the next page */ window.addEventListener('scroll', s, { passive: true }); return () => window.removeEventListener('scroll', s)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const first = useRef(true)
  useEffect(() => { if (first.current) { first.current = false; return } setF({ ...OPEN, cat: cat ?? 'all' }) }, [cat])
  const show = (e?: React.FormEvent) => { e?.preventDefault(); grid.current?.scrollIntoView({ behavior: still() ? 'auto' : 'smooth', block: 'start' }) }
  const n = extras(f); const dirty = n > 0 || !!f.q || f.tab !== 'all' || f.cat !== 'all' || f.size !== 'any'
  const chips: [string, Partial<Filter>][] = [
    ...(f.q ? [[`“${f.q}”`, { q: '' }] as [string, Partial<Filter>]] : []), ...(f.tab !== 'all' ? [[TABS.find((t) => t.id === f.tab)!.name, { tab: 'all' }] as [string, Partial<Filter>]] : []), ...(f.cat !== 'all' ? [[catName(f.cat), { cat: 'all' }] as [string, Partial<Filter>]] : []), ...(f.size !== 'any' ? [[`Size ${f.size}`, { size: 'any' }] as [string, Partial<Filter>]] : []),
    ...(f.max < TOP ? [[`Up to ${naira(f.max)}`, { max: TOP }] as [string, Partial<Filter>]] : []), ...(f.weight !== 'any' ? [[`${WEIGHTS.find((w) => w.id === f.weight)!.name} cloth`, { weight: 'any' }] as [string, Partial<Filter>]] : []), ...(f.days < SLOWEST ? [[`Within ${f.days} days`, { days: SLOWEST }] as [string, Partial<Filter>]] : []),
  ]
  return (
    <div className="sh" onClickCapture={() => { kept.y = window.scrollY }}>
      <section className="sh__panel" aria-labelledby="sh-h">
        <div className="sh__sky" aria-hidden="true" />
        <div className="sh__top">
          <h1 id="sh-h">We make <em>the best clothes</em> to be yourself in</h1>
          <div><p>{PIECES.length} pieces, all cut in our Lagos workshop. We sew yours after you order it, so give us {FASTEST} to {SLOWEST} days.</p><a href="#make" className="btn btn--line btn--plain">Make your own</a></div>
        </div>
        <Platform want={f.cat === 'all' ? undefined : f.cat} />
        <form className="sh__find" role="search" onSubmit={show}>
          <div className="sh__tabs" role="radiogroup" aria-label="Show">{TABS.map((t) => <button key={t.id} type="button" role="radio" aria-checked={f.tab === t.id} onClick={() => set({ tab: t.id })}>{t.name}</button>)}</div>
          <div className="sh__row">
            <label className="sh__f sh__f--q"><span>Looking for</span><input type="search" value={f.q} placeholder="Jeans, wedding, blue" autoComplete="off" enterKeyHint="search" onChange={(e) => setF((o) => ({ ...o, q: e.target.value }))} /></label>
            <label className="sh__f"><span>Type</span><select value={f.cat} onChange={(e) => set({ cat: e.target.value as Filter['cat'] })}><option value="all">All clothes</option>{CATS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select><Icon name="chev" size={18} w={2.2} /></label>
            <label className="sh__f sh__f--s"><span>Size</span><select value={f.size} onChange={(e) => set({ size: e.target.value as Filter['size'] })}><option value="any">Any size</option>{SIZES.map((s) => <option key={s} value={s}>{s}</option>)}</select><Icon name="chev" size={18} w={2.2} /></label>
            <button type="button" className="sh__adv" aria-expanded={more} aria-controls="sh-more" onClick={() => setMore((m) => !m)}><Icon name="sliders" size={20} />Advanced{n ? <b className="num">{n}</b> : null}</button>
            <button type="submit" className="btn btn--plain sh__go"><Icon name="search" size={19} w={2.3} />Search</button>
          </div>
          <div className="sh__more" id="sh-more" data-open={more} inert={!more}><div>
            <label className="sh__rng"><span>Spend up to <b className="num">{naira(f.max)}</b></span><input type="range" min={FLOOR} max={TOP} step={1000} value={f.max} onChange={(e) => setF((o) => ({ ...o, max: +e.target.value }))} /></label>
            <label className="sh__rng"><span>Ready within <b className="num">{f.days} days</b></span><input type="range" min={FASTEST} max={SLOWEST} value={f.days} onChange={(e) => setF((o) => ({ ...o, days: +e.target.value }))} /></label>
            <div className="sh__seg" role="radiogroup" aria-label="Cloth weight"><span>Cloth</span><div>{WEIGHTS.map((w) => <button key={w.id} type="button" role="radio" aria-checked={f.weight === w.id} onClick={() => set({ weight: w.id })}>{w.name}</button>)}</div></div>
          </div></div>
        </form>
      </section>
      <section ref={grid} className="sh__grid" aria-labelledby="sh-n">
        <header>
          <h2 id="sh-n" className="h-l" aria-live="polite"><span className="num">{list.length}</span> {list.length === 1 ? 'piece' : 'pieces'}</h2>
          <ul>{chips.map(([name, off]) => <li key={name}><button type="button" onClick={() => set(off)} aria-label={`Remove ${name}`}>{name}<Icon name="x" size={14} w={2.6} /></button></li>)}{dirty && chips.length > 1 && <li><button type="button" className="sh__clear" onClick={() => set(OPEN)}>Clear all</button></li>}</ul>
          <label className="sh__sort"><span className="sr">Sort by</span><select value={f.sort} onChange={(e) => set({ sort: e.target.value as Sort })}>{SORTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select><Icon name="chev" size={18} w={2.2} /></label>
        </header>
        {list.length ? <div className="sh__cards">{list.map((p, i) => <div key={p.id} style={{ viewTransitionName: `p-${p.id}` }}><PieceCard p={p} eager={i < 3} /></div>)}</div>
          : <div className="sh__none"><Stack dyes={[]} /><p className="h-m">Nothing fits all of that.</p><p>Take one thing off the list above, or try one of these.</p><div className="sh__try">{TRY.map((q) => <button key={q} type="button" onClick={() => set({ ...OPEN, q })}>{q}</button>)}</div><button type="button" className="btn btn--plain" onClick={() => set(OPEN)}>Show all clothes</button></div>}
      </section>
    </div>
  )
}
