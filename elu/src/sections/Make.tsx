import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Icon, type IconName } from '../components/Icon'
import { SIZES, img, mustPiece, type Size } from '../data/pieces'
import { useDraft } from '../lib/draft'
import { DYES, INKS, dip, lines } from '../lib/dyes'
import { naira } from '../lib/money'
import { flyToBag } from '../lib/motion'
import { CUSTOM_FEE, shop, type Custom } from '../lib/shop'
import '../styles/make.css'

const IDEAS = [{ words: 'Ọmọ Èkó', say: 'Child of Lagos' }, { words: 'E go be', say: 'It will work out' }, { words: 'Small small', say: 'Bit by bit' }]
const ALIGN: { id: Custom['align']; icon: IconName; name: string }[] = [{ id: 'left', icon: 'alignleft', name: 'Left' }, { id: 'center', icon: 'aligncenter', name: 'Centre' }, { id: 'right', icon: 'alignright', name: 'Right' }]
const url = (p: string) => `url("${new URL(img(p), document.baseURI).href}")`

export function Make() {
  const [dye, setDye] = useDraft('dye', 0, (v) => v in DYES); const [wash, setWash] = useDraft('wash', 100); const [ink, setInk] = useDraft('ink', 0, (v) => v in INKS); const [fade, setFade] = useDraft('fade', 100); const [layer, setLayer] = useState<'bg' | 'fg'>('bg')
  const [words, setWords] = useDraft('words', 'Ọmọ Èkó'); const [align, setAlign] = useDraft<Custom['align']>('align', 'center', (v) => ALIGN.some((a) => a.id === v)); const [wide, setWide] = useDraft('wide', 112); const [size, setSize] = useDraft<Size>('size', 'M', (v) => SIZES.includes(v)); const [tab, setTab] = useDraft<'write' | 'borrow'>('tab', 'borrow', (v) => v === 'write' || v === 'borrow'); const [done, setDone] = useState(false)
  const btn = useRef<HTMLButtonElement>(null); const D = DYES[dye]!; const cloth = dip(D.hex, wash); const inkHex = INKS[ink]!.hex; const rows = lines(words); const price = mustPiece('hoodie').price + (rows.length || wash ? CUSTOM_FEE : 0)
  const order = () => { shop.add('hoodie', size, { dye: cloth, dyeName: wash ? D.name : 'No', words: words.trim(), ink: inkHex, align, wash, stretch: wide }); if (btn.current) flyToBag(btn.current, cloth); setDone(true) }
  useEffect(() => { if (!done) return; const t = window.setTimeout(() => setDone(false), 1900); return () => window.clearTimeout(t) }, [done])
  const amount = layer === 'bg' ? wash : fade; const setAmount = layer === 'bg' ? setWash : setFade
  return (
    <section className="make" id="make" aria-labelledby="make-h" style={{ '--cloth': cloth, '--dip': D.hex, '--inkc': inkHex } as React.CSSProperties}>
      <div className="wrap">
        <header className="make__head">
          <p className="make__note"><Star />{mustPiece('hoodie').gsm}g cotton, cut in your size<Star /></p>
          <h2 id="make-h" className="h-xl"><span className="make__kick">K<span className="make__i">ı<i /><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M26.500 3.500a6.400 6.400 0 0 1 9 9l-5 5 1.600 1.600-3 3L16.900 10l3-3 1.600 1.500 5-5Z" fill="currentColor" /><path d="M18.300 12.800 27 21.500 12.600 35.900c-1 1-2.300 1.500-3.700 1.500H7.200l-2.800 1.500-3.300-3.300 1.500-2.800v-1.700c0-1.400.5-2.700 1.500-3.700l14.200-14.600Z" fill="var(--sheet-2)" stroke="currentColor" strokeWidth="2" /><path d="m13 25 7.500.2-9.300 9.300c-.6.6-1.300.9-2.100.9H7L5 34l.2-2c0-.8.3-1.600.9-2.200L13 25Z" fill="var(--dip)" /></svg></span>ck off</span> your<br /><span className="box">own hoodie<i /><i /><i /><i /></span> in 3 days</h2>
          <p className="lead">Pick a dye, write a few words and choose how wide the letters stand. We dye it, print it and send it.</p>
        </header>
        <div className="make__desk">
          <div className="make__col make__col--l">
            <div className="pan pan--sw" role="radiogroup" aria-label="Dye">{DYES.map((d, i) => <button key={d.name} type="button" role="radio" aria-checked={dye === i} aria-label={d.name} title={d.name} style={{ '--c': d.hex } as React.CSSProperties} onClick={() => { setDye(i); if (wash < 15) setWash(100) }}><i /></button>)}</div>
            <div className="pan pan--words">
              <div className="pan__tabs" role="tablist" aria-label="Words"><button type="button" role="tab" aria-selected={tab === 'borrow'} onClick={() => setTab('borrow')}>Borrow words</button><button type="button" role="tab" aria-selected={tab === 'write'} onClick={() => setTab('write')}>Write your own</button></div>
              {tab === 'borrow' ? <ul>{IDEAS.map((x) => <li key={x.words}><button type="button" aria-pressed={words === x.words} onClick={() => setWords(x.words)}>{words === x.words && <small>On the chest</small>}<i style={{ background: cloth, color: inkHex }}>{x.words[0]}</i><span><b>{x.words}</b><em>{x.say}</em></span></button></li>)}</ul>
                : <div className="pan__write"><label htmlFor="mk-words">Up to 18 letters</label><input id="mk-words" value={words} maxLength={18} autoComplete="off" spellCheck={false} placeholder="Type something" onChange={(e) => setWords(e.target.value)} /><p>Two short words sit best. Leave it empty for a plain hoodie.</p></div>}
            </div>
          </div>
          <div className="make__mid">
            <Body rows={rows} align={align} wide={wide} fade={fade} setWide={setWide} />
            <div className="make__card">
              <span className="make__tag">{wash ? `${D.name}${wash < 100 ? ` ${wash}%` : ''}` : 'Undyed'}</span>
              <dl><div><dd className="num">{mustPiece('hoodie').gsm}g</dd><dt>Cotton</dt></div><div><dd data-size={size}>{size}</dd><dt>Size</dt></div><div><dd className="num">3 days</dd><dt>To make</dt></div></dl>
              <button ref={btn} type="button" className="btn btn--stitch" onClick={order}><span aria-live="polite">{done ? 'In your bag' : 'Order mine'}</span><span className="num">{naira(price)}</span><span className="disc"><Icon name={done ? 'check' : 'ne'} size={19} w={2.2} /></span></button>
            </div>
          </div>
          <div className="make__col make__col--r">
            <div className="pan pan--set">
              <div role="radiogroup" aria-label="Where the words sit">{ALIGN.map((a) => <button key={a.id} type="button" role="radio" aria-checked={align === a.id} aria-label={a.name} onClick={() => setAlign(a.id)}><Icon name={a.icon} size={20} w={2.2} /></button>)}</div>
              <div role="radiogroup" aria-label="Size">{SIZES.map((s) => <button key={s} type="button" role="radio" aria-checked={size === s} data-size={s} onClick={() => setSize(s)}>{s}</button>)}</div>
            </div>
            <div className="pan pan--ink"><span>Ink</span><div role="radiogroup" aria-label="Ink">{INKS.map((x, i) => <button key={x.name} type="button" role="radio" aria-checked={ink === i} aria-label={x.name} title={x.name} style={{ '--c': x.hex } as React.CSSProperties} onClick={() => setInk(i)}><i /></button>)}</div></div>
            <div className="pan pan--wide"><label htmlFor="mk-wide"><span style={{ fontStretch: '50%' }}>Taken in</span><span style={{ fontStretch: '150%' }}>Let out</span></label><input id="mk-wide" type="range" min={50} max={150} value={wide} aria-label="Letter width" onChange={(e) => setWide(+e.target.value)} /></div>
            <div className="pan pan--op">
              <input type="range" min={0} max={100} value={amount} aria-label={layer === 'bg' ? 'Dye strength' : 'Ink strength'} style={{ '--c': layer === 'bg' ? D.hex : inkHex } as React.CSSProperties} onChange={(e) => setAmount(+e.target.value)} />
              <div><span role="radiogroup" aria-label="What the slider changes"><button type="button" role="radio" aria-checked={layer === 'bg'} onClick={() => setLayer('bg')}>Dye</button><button type="button" role="radio" aria-checked={layer === 'fg'} onClick={() => setLayer('fg')}>Ink</button></span><b className="num">{amount}%</b></div>
            </div>
          </div>
        </div>
        <svg className="make__sign" viewBox="0 0 720 66" role="img" aria-label="Nobody else will have this one"><text x="360" y="48" textAnchor="middle">Nobody else will have this one</text></svg>
      </div>
    </section>
  )
}
const Star = () => <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="m12 1 2.100 4.600L18.500 3l-.6 5 5.100 0-3.900 3.300L23 14.500l-5 .6.500 5-4.300-2.600L12 22l-2.100-4.500L5.500 20l.6-5L1 14.500l3.900-3.200L1 8l5.100 0-.6-5 4.400 2.600L12 1Z" fill="currentColor" /></svg>

/** the chest, in the photo's own pixels: where words can go */
const CHEST = { x: 492, y: 512, w: 356, h: 300 }; const P = { w: 1195, h: 1300 }
function Body({ rows, align, wide, fade, setWide }: { rows: string[]; align: Custom['align']; wide: number; fade: number; setWide: (n: number) => void }) {
  const box = useRef<HTMLDivElement>(null); const txt = useRef<HTMLDivElement>(null); const [fit, setFit] = useState({ px: 40, k: 0.5 }); const key = rows.join('|')
  useLayoutEffect(() => {
    const el = box.current!; const t = txt.current!
    const run = () => { const k = el.clientWidth / P.w; if (!k) return; t.style.fontSize = '100px'; const w = Math.max(1, ...[...t.children].map((c) => (c.firstElementChild as HTMLElement).offsetWidth)); const px = Math.min((CHEST.w * k) / (w / 100), ((CHEST.h * k) / Math.max(1, rows.length)) * 0.86, 190 * k); t.style.fontSize = `${px}px`; setFit({ px, k }) }
    run(); void document.fonts?.ready.then(run); const ro = new ResizeObserver(run); ro.observe(el); return () => ro.disconnect()
  }, [key, wide, rows.length])
  const drag = useRef<{ x: number; w: number } | null>(null); const H = fit.px * 0.98 * rows.length; const top = CHEST.y * fit.k + Math.max(0, (CHEST.h * fit.k - H) * 0.42); const bg = { backgroundImage: `${url('make/cloth')}, linear-gradient(var(--inkc), var(--inkc))`, backgroundSize: `${P.w * fit.k}px ${P.h * fit.k}px, auto` }
  // the letters are cut from the same cloth: line its folds up under each row (measure every row first, then move them)
  useLayoutEffect(() => { const rs = [...txt.current!.querySelectorAll<HTMLElement>('[data-line]')]; const at = rs.map((e) => [e.offsetLeft, e.offsetTop] as const); rs.forEach((e, i) => { e.style.backgroundPosition = `${-(CHEST.x * fit.k + at[i]![0])}px ${-(top + at[i]![1])}px, 0 0` }) })
  return (
    <div ref={box} className="bod" role="img" aria-label={`A model wearing your hoodie${rows.length ? `, with the words ${rows.join(' ')}` : ''}`}>
      <span className="bod__glow" /><img src={img('make/person')} alt="" width={P.w} height={P.h} loading="lazy" />
      <span className="bod__dye" style={{ '--src': url('make/cloth') } as React.CSSProperties}><i /></span>
      <div ref={txt} className="bod__txt" style={{ left: CHEST.x * fit.k, top, width: CHEST.w * fit.k, fontStretch: `${wide}%`, textAlign: align, opacity: fade / 100 }}>
        {rows.map((r, i) => <div key={i}><span style={{ ...bg, backgroundPosition: '0 0' }} data-line={i}>{r}</span></div>)}
      </div>
      {rows.length > 0 && <span className="box box--chest" style={{ left: CHEST.x * fit.k - 9, top: top - 5, width: CHEST.w * fit.k + 18, height: H + 10 }}><i /><i /><i /><i /><b title="Drag to let the letters out" onPointerDown={(e) => { drag.current = { x: e.clientX, w: wide }; e.currentTarget.setPointerCapture(e.pointerId) }} onPointerMove={(e) => { const d = drag.current; if (d) setWide(Math.round(Math.max(50, Math.min(150, d.w + (e.clientX - d.x) * 0.5)))) }} onPointerUp={() => { drag.current = null }} onPointerCancel={() => { drag.current = null }} /></span>}
    </div>
  )
}
