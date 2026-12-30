/** The shop. Pictures melt into their cards, from the top on small cards and from the side on wide ones. */
import { useLayoutEffect, useRef, useState } from 'react'
import { MENU, type Item, type Kind } from '../data/drinks'
import { naira } from '../lib/money'
import { img } from '../lib/img'
import { carry } from '../lib/cup'
import { backdrop, look } from '../lib/look'
import { gsap, reduced, useMedia } from '../lib/motion'
import { sfx } from '../lib/sound'
import { set, toggleSaved, useStore } from '../lib/store'
import { Add } from '../components/Add'
import { Icon } from '../components/Icon'
import '../styles/menu.css'

type Pick = 'all' | Kind | 'saved'
const PICKS: { id: Pick; name: string }[] = [
  { id: 'all', name: 'Everything' }, { id: 'hot', name: 'Hot' }, { id: 'iced', name: 'Iced' }, { id: 'blended', name: 'Blended' }, { id: 'bite', name: 'Bites' }, { id: 'saved', name: 'Saved' },
]
/** Which drinks get a wide card. The rest sit in pairs between them. */
const WIDE = new Set(['crumble', 'flat', 'cream', 'shake', 'croissant'])

export function Menu() {
  const saved = useStore((s) => s.saved)
  const [pick, setPick] = useState<Pick>('all')
  const phone = useMedia('(max-width: 859px)')
  const grid = useRef<HTMLUListElement>(null)
  const pills = useRef<HTMLDivElement>(null)
  const blob = useRef<HTMLSpanElement>(null)
  const list = MENU.filter((m) => (pick === 'all' ? true : pick === 'saved' ? saved.includes(m.id) : m.kind === pick))

  // The marker stretches to the new pill before it lets go of the old one.
  useLayoutEffect(() => {
    const place = (still = false) => {
      const on = pills.current?.querySelector<HTMLElement>('[aria-pressed="true"]')
      const b = blob.current
      if (!on || !b) return
      const from = { l: parseFloat(b.style.left || '0'), r: parseFloat(b.style.left || '0') + parseFloat(b.style.width || '0') }
      const to = { l: on.offsetLeft, r: on.offsetLeft + on.offsetWidth }
      const draw = (l: number, r: number) => { b.style.left = `${l}px`; b.style.width = `${Math.max(20, r - l)}px`; b.style.top = `${on.offsetTop}px` }
      if (still || reduced() || !b.style.width) { draw(to.l, to.r); return }
      const right = to.l > from.l
      const o = { ...from }
      gsap.killTweensOf(b)
      gsap.timeline({ onUpdate: () => draw(o.l, o.r) })
        .to(o, { [right ? 'r' : 'l']: right ? to.r : to.l, duration: 0.3, ease: 'power3.out' }, 0)
        .to(o, { [right ? 'l' : 'r']: right ? to.l : to.r, duration: 0.7, ease: 'elastic.out(1, 0.7)' }, 0.1)
    }
    place()
    const re = () => place(true)
    addEventListener('resize', re)
    void document.fonts?.ready.then(re)
    return () => removeEventListener('resize', re)
  }, [pick])

  useLayoutEffect(() => {
    if (reduced() || !grid.current || pick === 'all') return
    gsap.fromTo(grid.current.children, { scale: 0.86, y: 30, opacity: 0 }, { scale: 1, y: 0, opacity: 1, duration: 0.8, stagger: 0.04, ease: 'elastic.out(0.9, 0.8)', clearProps: 'transform' })
  }, [pick])

  return (
    <section className="menu" id="menu" aria-labelledby="menu-t">
      <div className="menu-head">
        <h2 id="menu-t">What are you having?</h2>
        <div className="picks" ref={pills} role="group" aria-label="Filter the menu">
          <span className="pick-blob" ref={blob} aria-hidden="true" />
          {PICKS.map((p, i) => (
            <button key={p.id} aria-pressed={p.id === pick} onClick={() => { setPick(p.id); sfx.cord(i) }}>{p.name}{p.id === 'saved' && saved.length > 0 && <span className="num"> {saved.length}</span>}</button>
          ))}
        </div>
      </div>
      <p className="menu-tip">Tap a picture for sizes and what’s in it. You can also pick a drink up and carry it to the cup.</p>
      {list.length ? (
        <ul className="cards" ref={grid} data-all={pick === 'all' || undefined}>
          {list.map((m, i) => <Card key={m.id} m={m} wide={pick === 'all' ? WIDE.has(m.id) : phone && list.length % 2 === 1 && i === 0} saved={saved.includes(m.id)} />)}
        </ul>
      ) : (
        <p className="menu-none"><Icon name="save" /> Nothing saved yet. Tap the bookmark on anything you like the look of.</p>
      )}
    </section>
  )
}

function Card({ m, wide, saved }: { m: Item; wide: boolean; saved: boolean }) {
  const pic = useRef<HTMLButtonElement>(null)
  const bg = backdrop(m)
  const line = { id: m.id, ...(m.kind === 'bite' ? {} : { size: 'm' as const }) }
  return (
    <li className="card" data-wide={wide || undefined} data-cut={m.cutout || undefined} style={bg}>
      <button
        className="card-pic" ref={pic} aria-label={`${m.name}, details`} onClick={() => { set({ product: m.id }); sfx.pop() }}
        onPointerDown={(e) => carry(e, line, look({ id: m.id }))} onContextMenu={(e) => matchMedia('(pointer: coarse)').matches && e.preventDefault()}
      >
        <span className="card-bg" aria-hidden="true">{!m.cutout && <img src={img(m.img)} alt="" loading="lazy" draggable={false} style={{ objectPosition: m.focus }} />}</span>
        {m.cutout && <img className="card-cut" src={img(m.img)} alt="" loading="lazy" draggable={false} />}
      </button>
      <button className="card-save" aria-pressed={saved} aria-label={`Save ${m.name}`} onClick={() => { toggleSaved(m.id); saved ? sfx.remove() : sfx.pop(5) }}><Icon name="save" /></button>
      <div className="card-body">
        <span className="card-chip" style={{ background: m.color }} title={m.shade} />
        <h3>{m.name}</h3>
        <p>{m.note}</p>
        <ul className="card-parts">{m.parts.slice(0, wide ? 4 : 2).map((p) => <li key={p}>{p}</li>)}</ul>
        <div className="card-foot">
          <dl>
            <div><dd className="num">{naira(m.price)}</dd><dt>{m.kind === 'bite' ? 'each' : 'regular'}</dt></div>
            <div><dd className="num">{m.ready} min</dd><dt>ready in</dt></div>
            {m.kind !== 'bite' && <div className="card-kick"><dd><span className="sr">{m.strength} out of 5</span>{[1, 2, 3, 4, 5].map((n) => <i key={n} data-on={n <= m.strength || undefined} />)}</dd><dt>strength</dt></div>}
          </dl>
          <Add line={line} name={m.name} from={() => pic.current} />
        </div>
      </div>
    </li>
  )
}
