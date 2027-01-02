import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { Icon } from '../components/Icon'
import { PIECES, cardPic, img, mustPiece } from '../data/pieces'
import { SAMPLE, keepMine, readMine, type Said } from '../data/said'
import { useDraft } from '../lib/draft'
import { gsap, still, useGsap, useSeen } from '../lib/motion'
import { wear } from '../lib/route'
import '../styles/talk.css'

const first = (s: string) => s.split(' ')[0]!
function Cursor({ name, tint, className = '' }: { name: string; tint: string; className?: string }) {
  return <span className={`cur ${className}`} style={{ '--c': tint } as React.CSSProperties} aria-hidden="true"><svg viewBox="0 0 22 22" width="22" height="22"><path d="M3.600 2.200 19 8.300c1.100.4 1 2-.1 2.300l-5.600 1.500c-.5.1-.9.500-1 1l-1.600 5.700c-.3 1.100-1.900 1.200-2.300.1L1.900 3.900c-.4-1.100.6-2.100 1.700-1.700Z" /></svg><b>{name}</b></span>
}
const Handles = () => <><i /><i /><i /><i /></>
/** where each word starts from, and who is carrying it */
const WORDS = [
  { w: 'Picture', by: 'Tobi', tint: '#2a3bc4', x: -420, y: 190 }, { w: 'this', by: 'Amaka', tint: '#0b7d46', x: 90, y: 420 },
  { w: 'on', by: 'Ife', tint: '#b04a08', x: 260, y: -240 }, { w: 'you', by: 'You', tint: '#2f6df0', x: 620, y: 260 },
] as const

/** "Picture this" and "Profiles" in one place: named cursors build the sentence, then carry in what people wore and said. */
export function Talk() {
  const ref = useRef<HTMLElement>(null); const [mine, setMine] = useState<Said[]>(readMine); const all = [...mine, ...SAMPLE]
  const [pile, setPile] = useState<{ k: number; id: string }[]>([{ k: 0, id: SAMPLE[0]!.id }]); const [on, setOn] = useState(false); const [writing, setWriting] = useState(false); const [auto, setAuto] = useState(true)
  const now = all.find((s) => s.id === pile[pile.length - 1]!.id) ?? SAMPLE[0]!
  const show = (id: string) => setPile((p) => (p[p.length - 1]!.id === id ? p : [...p.slice(-3), { k: p[p.length - 1]!.k + 1, id }]))
  const choose = (id: string) => { setAuto(false); show(id) }

  const seen = useRef(false); useSeen(ref, (s) => { seen.current = s })
  // one quiet lap through the samples, then it stops and waits for you
  useEffect(() => {
    if (!on || !auto || writing || still()) return
    const t = window.setInterval(() => { if (!seen.current || document.hidden) return; setPile((p) => { const i = SAMPLE.findIndex((s) => s.id === p[p.length - 1]!.id); if (i + 1 >= SAMPLE.length) { setAuto(false); return p } return [...p.slice(-3), { k: p[p.length - 1]!.k + 1, id: SAMPLE[i + 1]!.id }] }) }, 4600)
    return () => window.clearInterval(t)
  }, [on, auto, writing])

  useGsap(ref, (el) => {
    const words = [...el.querySelectorAll<HTMLElement>('.tw')]; const box = el.querySelector<HTMLElement>('.tw__box')!; const you = el.querySelector<HTMLElement>('.cur--you')!; const k = Math.min(1, innerWidth / 1300)
    if (still()) { setOn(true); return }
    const tl = gsap.timeline({ paused: true })
    words.forEach((w, i) => {
      const o = WORDS[i]!; const cur = w.querySelector<HTMLElement>('.cur--by')
      tl.fromTo(w, { x: o.x * k, y: o.y * k, opacity: 0 }, { x: 0, y: 0, duration: 1.05, ease: 'power3.inOut' }, i * 0.2).to(w, { opacity: 1, duration: 0.2 }, i * 0.2)
      if (cur) tl.to(cur, { x: (i - 1) * 90 - 40, y: 120, opacity: 0, duration: 0.8, ease: 'power2.in' }, i * 0.2 + 1.15)
    })
    tl.fromTo(box, { width: 14, height: 14 }, { width: '100%', height: '100%', duration: 0.7, ease: 'power3.inOut', clearProps: 'width,height' }, 1.75)
    gsap.set(words, { opacity: 0 })
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); tl.play(); setOn(true) } }, { rootMargin: '0px 0px -22% 0px' }); io.observe(el)
    // your own pointer gets a name tag too
    const x = gsap.quickTo(you, 'x', { duration: 0.35, ease: 'power3' }); const y = gsap.quickTo(you, 'y', { duration: 0.35, ease: 'power3' }); let home = { x: 0, y: 0 }; let out = false
    const move = (e: PointerEvent) => { if (e.pointerType !== 'mouse' || tl.progress() < 1) return; if (!out) { const r = you.getBoundingClientRect(); home = { x: r.left + scrollX, y: r.top + scrollY }; out = true; you.dataset.out = 'true' } x(e.clientX + scrollX - home.x + 8); y(e.clientY + scrollY - home.y + 8) }
    const leave = () => { if (!out) return; out = false; delete you.dataset.out; x(0); y(0) }
    el.addEventListener('pointermove', move, { passive: true }); el.addEventListener('pointerleave', leave)
    return () => { io.disconnect(); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave) }
  })

  const post = (s: Said) => { const next = [s, ...mine].slice(0, 6); setMine(next); keepMine(next); setWriting(false); setAuto(false); window.setTimeout(() => show(s.id), 420) }
  const drop = (id: string) => { const next = mine.filter((m) => m.id !== id); setMine(next); keepMine(next); choose((next[0] ?? SAMPLE[0]!).id) }
  const add = useRef<HTMLButtonElement>(null)
  return (
    <section ref={ref} className="talk" id="talk" aria-labelledby="talk-h" data-on={on}>
      <div className="talk__sky" aria-hidden="true"><i /><i /><i /></div>
      <div className="wrap talk__in">
        <h2 id="talk-h" className="talk__h" aria-label="Picture this on you">
          {WORDS.map((o, i) => <span key={o.w} className="tw" aria-hidden="true">{i === 3 && <span className="tw__box"><Handles /></span>}{o.w}{i === 3 ? <Cursor name="You" tint={o.tint} className="cur--you" /> : <Cursor name={o.by} tint={o.tint} className="cur--by" />}</span>)}
        </h2>
        <div className="talk__say">
          <p className="lead">Tap a name. Their cursor brings you what they bought, and what they said about it.</p>
          <p className="small">These comments are samples. Real ones take their place when real parcels land.</p>
        </div>
        <div className="talk__pile">
          <div className="shots">
            {pile.map((x, i) => { const s = all.find((a) => a.id === x.id); if (!s) return null; const p = mustPiece(s.piece); const top = i === pile.length - 1
              return <a key={x.k} href={wear(p.id)} className="shot" data-top={top} tabIndex={top ? 0 : -1} aria-hidden={!top} aria-label={`${p.name}, look closer`} style={{ '--d': pile.length - 1 - i, '--r': `${((x.k * 47) % 13) - 6}deg`, background: p.ground } as React.CSSProperties}><img src={cardPic(p)} alt="" width={640} height={800} />{top && <span className="shot__box"><Handles /></span>}{top && <Cursor name={first(s.name)} tint={s.tint} className="cur--by" />}</a> })}
          </div>
          <Pill s={now} onDrop={now.mine ? () => drop(now.id) : undefined} />
        </div>
        <div className="talk__prof">
          <div className="prof" data-flip={writing}>
            <div className="prof__side prof__front" inert={writing}>
              <header><h3>Profiles</h3><button ref={add} type="button" className="prof__add" onClick={() => setWriting(true)}>Add yours<Icon name="plus" size={18} w={2.4} /></button></header>
              <ul tabIndex={-1}>{all.map((s, i) => <li key={s.id} style={{ '--i': i } as React.CSSProperties}><button type="button" aria-pressed={now.id === s.id} onClick={() => choose(s.id)}><Face s={s} /><b>{s.name}</b><span>{mustPiece(s.piece).name}</span></button></li>)}</ul>
            </div>
            <Write open={writing} close={() => { setWriting(false); requestAnimationFrame(() => add.current?.focus({ preventScroll: true })) }} post={post} />
          </div>
        </div>
      </div>
    </section>
  )
}
function Face({ s }: { s: Said }) { return s.face ? <img src={img(`face/${s.face}`)} alt="" width={200} height={200} loading="lazy" /> : <i className="prof__init" style={{ background: s.tint }}>{s.name[0]?.toUpperCase()}</i> }

/** the notification: it stretches to fit whatever is being said */
function Pill({ s, onDrop }: { s: Said; onDrop?: (() => void) | undefined }) {
  const inner = useRef<HTMLDivElement>(null); const [box, setBox] = useState<{ w: number; h: number } | null>(null)
  useLayoutEffect(() => { const el = inner.current!; const f = () => setBox({ w: el.offsetWidth, h: el.offsetHeight }); f(); void document.fonts?.ready.then(f); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f) }, [s.id, s.words])
  return (
    <div className="pop" aria-live="polite" style={box ? { width: box.w, height: box.h } : undefined}>
      <div key={s.id} ref={inner} className="pop__in"><Face s={s} /><div><p><b>{s.name}</b> <span>({mustPiece(s.piece).name})</span><time>{s.when}</time></p><p className="pop__w">{s.words}</p>{onDrop && <button type="button" onClick={onDrop}>Remove my comment</button>}</div></div>
    </div>
  )
}

function Write({ open, close, post }: { open: boolean; close: () => void; post: (s: Said) => void }) {
  const [name, setName] = useDraft('said-name', ''); const [piece, setPiece] = useDraft<string>('said-piece', 'sky', (v) => PIECES.some((p) => p.id === v)); const [words, setWords] = useDraft('said', ''); const [bad, setBad] = useState(''); const box = useRef<HTMLInputElement>(null); const say = useRef<HTMLTextAreaElement>(null)
  useEffect(() => { if (open) { const t = window.setTimeout(() => box.current?.focus({ preventScroll: true }), 420); return () => window.clearTimeout(t) } }, [open])
  const send = (e: FormEvent) => {
    e.preventDefault(); const n = name.trim(); const w = words.trim()
    if (!n) { setBad('Add a name, even a nickname.'); box.current?.focus(); return } if (w.length < 3) { setBad('Say a little more than that.'); say.current?.focus(); return }
    const tints = ['#2f6df0', '#0b7d46', '#b04a08', '#7a3fbf', '#0c7480']; setBad(''); setWords('')
    post({ id: `m${Date.now()}`, name: n, face: null, piece, when: 'Just now', words: w, tint: tints[n.length % tints.length]!, mine: true })
  }
  return (
    <form className="prof__side prof__back" inert={!open} onSubmit={send} onKeyDown={(e) => { if (e.key === 'Escape') close() }} noValidate>
      <header><h3>Your comment</h3><button type="button" className="round" aria-label="Back to profiles" onClick={close}><Icon name="x" /></button></header>
      <label>Name<input ref={box} value={name} maxLength={22} autoComplete="given-name" onChange={(e) => setName(e.target.value)} /></label>
      <label>What you wore<select value={piece} onChange={(e) => setPiece(e.target.value)}>{PIECES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select><Icon name="chev" size={18} w={2.2} /></label>
      <label>What happened<textarea ref={say} value={words} maxLength={110} rows={3} onChange={(e) => setWords(e.target.value)} /><em className="num">{110 - words.length}</em></label>
      <p className="prof__bad" role="alert">{bad}</p>
      <button type="submit" className="btn btn--stitch">Post comment<span className="disc"><Icon name="ne" size={19} w={2.2} /></span></button>
      <p className="small">It is kept on this device only.</p>
    </form>
  )
}
