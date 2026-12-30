/**
 * Build your own. On the stage two wooden hands work a glass of coffee; pull anything that hangs and it changes. The desk in front
 * does the same job with ordinary buttons that stay exactly where they are, and is all a keyboard or a screen reader needs.
 */
import { useEffect, useRef, useState } from 'react'
import { DEFAULT_BUILD, ICES, MILKS, SHOTS, SIZES, SWEETS, type Build } from '../data/drinks'
import { buildPrice } from '../lib/order'
import { naira } from '../lib/money'
import { pour } from '../lib/cup'
import { img } from '../lib/img'
import { buildWords, look } from '../lib/look'
import { finePointer, useFrame } from '../lib/motion'
import { HAND, hinge, STRINGS, Theatre, type Hung, type Key } from '../lib/puppets'
import { sfx } from '../lib/sound'
import { Glass, type GlassHandle } from '../components/Glass'
import { Icon } from '../components/Icon'
import '../styles/strings.css'

interface Option { id: string | number; name: string; add: number }
const GROUPS: { key: Key; name: string; list: readonly Option[] }[] = [
  { key: 'size', name: 'Size', list: SIZES }, { key: 'milk', name: 'Milk', list: MILKS }, { key: 'shots', name: 'Shots', list: SHOTS },
  { key: 'ice', name: 'Ice', list: ICES }, { key: 'sweet', name: 'Sweet', list: SWEETS },
]
/** Short enough to sit under a small picture. */
const SHORT: Record<string, string> = { whole: 'Whole', oat: 'Oat', coconut: 'Coconut', none: 'None', 1: 'One', 2: 'Two', 3: 'Three', 4: 'Four', some: 'Some', loads: 'Loads' }
const short = (o: Option) => SHORT[o.id] ?? o.name
const extra = (n: number) => (n ? `${n > 0 ? '+' : '−'}${naira(Math.abs(n))}` : '')
const pickOf = (key: Key, b: Build) => { const g = GROUPS.find((x) => x.key === key)!; return g.list.find((o) => o.id === b[key])! }
const cubesIn = (b: Build) => ICES.find((o) => o.id === b.ice)!.cubes
const HANGING: Record<string, string> = { whole: 'milk1', oat: 'milk1', coconut: 'coconut1', honey: 'honey1', caramel: 'caramel1', chocolate: 'choc2' }

export function Strings() {
  const [b, setB] = useState<Build>(DEFAULT_BUILD)
  const [tab, setTab] = useState<Key>('milk')
  const [name, setName] = useState('')
  const [hung, setHung] = useState<Record<Hung, string>>({ milk: 'whole', shots: 'any', ice: 'any', sweet: 'honey' })
  const [cubes, setCubes] = useState(cubesIn(DEFAULT_BUILD))
  const stage = useRef<HTMLDivElement>(null)
  const glass = useRef<GlassHandle>(null)
  const show = useRef<Theatre | null>(null)
  const now = useRef(b)
  now.current = b

  const choose = (key: Key, id: Option['id'], wait = 0) => {
    if (now.current[key] === id) return
    const next = { ...now.current, [key]: id } as Build
    now.current = next
    setB(next)
    if (!wait) sfx.cord(GROUPS.findIndex((g) => g.key === key))
    show.current?.cue(key, next, wait)
  }
  const pull = useRef((_: Key) => {})
  pull.current = (key) => {
    const list = GROUPS.find((g) => g.key === key)!.list
    setTab(key)
    choose(key, list[(list.findIndex((o) => o.id === now.current[key]) + 1) % list.length]!.id)
  }
  /** One of everything, by chance, and never the same as now. */
  const surprise = () => {
    sfx.pop(4)
    GROUPS.map((g) => g.key).sort(() => Math.random() - 0.5).forEach((key, i) => {
      const others = GROUPS.find((g) => g.key === key)!.list.filter((o) => o.id !== now.current[key])
      choose(key, others[Math.floor(Math.random() * others.length)]!.id, 0.01 + i * 0.42)
    })
  }

  useEffect(() => {
    show.current = new Theatre(stage.current!, () => glass.current, now.current, {
      hang: (k, pic) => setHung((h) => ({ ...h, [k]: pic })), ice: (v) => setCubes(cubesIn(v)), pull: (k) => pull.current(k),
    })
    return () => { show.current = null }
  }, [])
  useFrame(stage, (dt, t) => show.current?.step(dt, t))

  const price = buildPrice(b)
  const line = { id: 'build', build: b, ...(name.trim() ? { label: name.trim() } : {}) }
  const group = GROUPS.find((g) => g.key === tab)!
  const grab = (key: Key) => ({ onPointerDown: (e: React.PointerEvent) => show.current?.grab(key, e) })

  return (
    <section className="strings panel clip" id="strings" aria-labelledby="strings-t">
      <div
        className="stage" ref={stage}
        onPointerMove={(e) => { if (finePointer()) { const r = e.currentTarget.getBoundingClientRect(); show.current?.lean(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1) } }}
        onPointerLeave={() => show.current?.lean(0, 0)}
      >
        <img className="stage-back" src={img('scene/stage')} alt="" loading="lazy" decoding="async" draggable={false} />
        <span className="stage-shade" aria-hidden="true" />
        <span className="stage-beam" aria-hidden="true" />
        <div className="stage-words">
          <h2 id="strings-t"><span>You pull</span> <span>the strings.</span></h2>
          <p>Pull anything that hangs, or pick below.</p>
        </div>
        <span className="stage-pool" aria-hidden="true" />
        <div className="hang" {...grab('size')}><Glass ref={glass} cubes={cubes} label={name.trim()} floor /></div>
        <canvas className="stage-wet" aria-hidden="true" />
        <div className="hands" aria-hidden="true">
          {[0, 1].map((h) => (
            <div className="hand" key={h}>
              {HAND.layers.map((l) => {
                const [part, x, y, w, t] = l
                return <img key={part} data-part={part} src={img(`hand/${part}`)} alt="" loading="lazy" decoding="async" draggable={false} style={{ left: `${x / 10}%`, top: `${(y / HAND.tall) * 100}%`, width: `${w / 10}%`, height: `${(t / HAND.tall) * 100}%`, transformOrigin: hinge(l) }} />
              })}
            </div>
          ))}
        </div>
        <svg className="cords" aria-hidden="true">{STRINGS.map((_, i) => [<path key={`${i}a`} className="cord-dark" />, <path key={`${i}b`} className="cord" />])}</svg>
        {/* Everything here can also be done from the desk, so it stays out of the way of keyboards and screen readers. */}
        <div className="puppets" aria-hidden="true">
          <div className="puppet" data-prop="milk" {...grab('milk')}><img src={img(`parts/${HANGING[hung.milk]}`)} alt="" draggable={false} />{hung.milk !== 'coconut' && <span className="puppet-word">{SHORT[hung.milk]}</span>}</div>
          <div className="puppet" data-prop="shots" {...grab('shots')}><img src={img('parts/porta1')} alt="" draggable={false} /></div>
          <div className="puppet" data-prop="ice" data-many={b.ice === 'loads' || undefined} {...grab('ice')}>{['ice4', 'ice1', 'ice2'].map((p) => <img key={p} src={img(`parts/${p}`)} alt="" draggable={false} />)}</div>
          <div className="puppet" data-prop="sweet" {...grab('sweet')}><img src={img(`parts/${HANGING[hung.sweet]}`)} alt="" draggable={false} /></div>
        </div>
      </div>

      <div className="desk">
        <div className="desk-tabs" role="tablist" aria-label="What goes in it">
          {GROUPS.map((g, i) => {
            const on = pickOf(g.key, b)
            return (
              <button
                key={g.key} role="tab" id={`desk-${g.key}`} aria-selected={tab === g.key} aria-controls="desk-panel" tabIndex={tab === g.key ? 0 : -1}
                onClick={() => { setTab(g.key); sfx.tick() }}
                onKeyDown={(e) => {
                  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
                  if (!d) return
                  e.preventDefault()
                  const to = GROUPS[(i + d + GROUPS.length) % GROUPS.length]!.key
                  setTab(to); document.getElementById(`desk-${to}`)?.focus()
                }}
              >
                <Pic k={g.key} id={on.id} /><span>{g.name}</span>{' '}<b>{short(on)}</b>
              </button>
            )
          })}
        </div>
        <div className="desk-panel" id="desk-panel" role="tabpanel" aria-labelledby={`desk-${tab}`}>
          <fieldset key={tab}>
            <legend className="sr">{group.name}</legend>
            {group.list.map((o) => (
              <label className="tile" key={o.id}>
                <input type="radio" name={`desk-${tab}`} checked={b[tab] === o.id} onChange={() => choose(tab, o.id)} aria-label={`${o.name}${o.add ? `, ${naira(Math.abs(o.add))} ${o.add > 0 ? 'more' : 'less'}` : ''}`} />
                <Pic k={tab} id={o.id} /><b>{short(o)}</b><i className="num">{extra(o.add) || '\u00a0'}</i>
              </label>
            ))}
          </fieldset>
        </div>
        <div className="desk-pay">
          <label className="desk-name"><span className="sr">Name on the cup</span><Icon name="pen" size={18} /><input value={name} maxLength={12} placeholder="Name on the cup" autoComplete="off" onChange={(e) => setName(e.target.value)} /></label>
          <button className="desk-dice" aria-label="Surprise me" onClick={surprise}><Icon name="dice" size={20} /> Surprise me</button>
          <p className="big num" aria-live="polite"><span className="sr">{buildWords(b).join(', ')}. </span>{naira(price)}</p>
          <button className="btn white" onClick={() => pour(line, look(line), glass.current?.el)}>Add to your cup</button>
        </div>
      </div>
    </section>
  )
}

/** The picture for one choice: real ice, real beans, real milk. */
function Pic({ k, id }: { k: Key; id: Option['id'] }) {
  const pics = {
    size: ['../drinks/swirl-s'], milk: { whole: ['milk1'], oat: ['oats1'], coconut: ['coconut1'] }[id as string], shots: ['bean2', 'bean3', 'bean5', 'bean2'].slice(0, Number(id)),
    ice: { some: ['ice1'], loads: ['ice2', 'ice4', 'ice1'] }[id as string], sweet: { honey: ['honey1'], caramel: ['jar1'], chocolate: ['choc1'] }[id as string],
  }[k]
  return (
    <span className="pic" data-k={k} data-id={id} data-n={pics?.length ?? 0}>
      {pics ? pics.map((p, i) => <img key={i} src={img(p.startsWith('..') ? p.slice(3) : `parts/${p}`)} alt="" loading="lazy" decoding="async" draggable={false} />) : <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.500" /><path d="m6 18 12-12" /></svg>}
    </span>
  )
}
