import { useEffect, useMemo, useRef, useState } from 'react'
import { Icon } from '../components/Icon'
import { PieceCard } from '../components/PieceCard'
import { Tape } from '../components/Tape'
import { LOOKS } from '../data/looks'
import { PIECES, bigPic, catName, img, mustPiece, type Piece, type Size } from '../data/pieces'
import { SAMPLE } from '../data/said'
import { naira } from '../lib/money'
import { flyToBag } from '../lib/motion'
import { tryOn } from '../lib/seek'
import { FREE_FROM, ZONES, shop, useShop } from '../lib/shop'
import '../styles/piece.css'

/** two of the same kind, two to wear next to it */
export function goesWith(p: Piece): Piece[] {
  const i = PIECES.indexOf(p); const ring = [...PIECES.slice(i + 1), ...PIECES.slice(0, i)]
  const same = ring.filter((x) => x.cat === p.cat).slice(0, 2); const other: Piece[] = []; for (const x of ring) if (x.cat !== p.cat && !other.some((o) => o.cat === x.cat) && other.length < 2) other.push(x)
  return [...same, ...other]
}
const WIDTH: Record<Size, number> = { S: 78, M: 95, L: 110, XL: 127, XXL: 145 }

export default function PiecePage({ id }: { id: string }) {
  const p = mustPiece(id); const [size, setSize] = useState<Size>(p.sizes.includes('M') ? 'M' : p.sizes[0]!); const [shot, setShot] = useState({ at: 0, k: 0 }); const [done, setDone] = useState(false); const btn = useRef<HTMLButtonElement>(null)
  const inBag = useShop((s) => s.lines.some((l) => l.id === id)); const look = LOOKS.some((l) => l.piece === id); const said = SAMPLE.find((s) => s.piece === id); const pals = useMemo(() => goesWith(p), [p])
  useEffect(() => { setSize(p.sizes.includes('M') ? 'M' : p.sizes[0]!); setShot({ at: 0, k: 0 }); setDone(false) }, [p])
  useEffect(() => { if (!done) return; const t = window.setTimeout(() => setDone(false), 1800); return () => window.clearTimeout(t) }, [done])
  const order = () => { shop.add(p.id, size); if (btn.current) flyToBag(btn.current, p.dye); setDone(true) }
  const small = Math.min(...ZONES.map((z) => z.fee))
  return (
    <div className="pp" style={{ '--studio': p.ground } as React.CSSProperties}>
      <div className="pp__in">
        <div className="pp__left">
          <Photo p={p} at={shot.at} k={shot.k} />
          {p.pics.length > 1 && <div className="pp__thumbs" role="group" aria-label="Pictures">{p.pics.map((x, i) => <button key={x} type="button" aria-label={`Picture ${i + 1}`} aria-current={shot.at === i} onClick={() => setShot((s) => (s.at === i ? s : { at: i, k: s.k + 1 }))}><img src={bigPic(x)} alt="" width={1200} height={1500} /></button>)}</div>}
        </div>
        <div className="pp__right">
          <nav aria-label="You are here"><a href={`#shop-${p.cat}`}><Icon name="left" size={18} />{catName(p.cat)}</a></nav>
          <h1 style={{ fontStretch: `${WIDTH[size]}%` }}>{p.name}</h1>
          <p className="pp__price num">{naira(p.price)}</p>
          <p className="lead">{p.words}</p>
          <Tape p={p} size={size} pick={setSize} />
          <div className="pp__buy"><button ref={btn} type="button" className="btn btn--stitch" onClick={order}><span aria-live="polite">{done ? 'In your bag' : `Order size ${size}`}</span><span className="disc"><Icon name={done ? 'check' : 'nav'} size={20} w={2.3} /></span></button>{inBag && <a href="#checkout" className="btn">Check out<span className="disc"><Icon name="ne" size={19} w={2.2} /></span></a>}</div>
          <dl className="pp__facts">
            <div><dt>In the parcel</dt><dd>{p.gets}</dd></div><div><dt>Cloth</dt><dd>{p.cloth}</dd></div>
            <div><dt>Ready in</dt><dd className="num">{p.days} days</dd></div><div><dt>Delivery</dt><dd className="num">from {naira(small)}, free over {naira(FREE_FROM)}</dd></div>
          </dl>
          <div className="pp__gsm"><p><span>Light</span><b className="num">{p.gsm} grams a square metre</b><span>Heavy</span></p><i style={{ '--w': (p.gsm - 100) / 480 } as React.CSSProperties} /></div>
          {look && <a href="#fitting" className="pp__look" onClick={() => tryOn.put(id)}><img src={img(`card/${p.pics[0]}`)} alt="" width={640} height={800} style={{ background: p.ground }} /><span><b>See it worn</b>Open the fitting room</span><Icon name="right" size={20} /></a>}
          {said && <figure className="pp__said">{said.face && <img src={img(`face/${said.face}`)} alt="" width={200} height={200} />}<div><blockquote>{said.words}</blockquote><figcaption>{said.name}, sample comment</figcaption></div></figure>}
        </div>
      </div>
      <section className="pp__pals" aria-labelledby="pals-h"><h2 id="pals-h" className="h-l">Hang it next to</h2><div>{pals.map((x) => <PieceCard key={x.id} p={x} />)}</div></section>
    </div>
  )
}

/** Pictures climb from hem to collar. A linen tester, the small glass used to count threads, follows the mouse; on a phone, tap to step closer. */
function Photo({ p, at, k }: { p: Piece; at: number; k: number }) {
  const box = useRef<HTMLButtonElement>(null); const lens = useRef<HTMLSpanElement>(null); const [near, setNear] = useState(false); const src = bigPic(p.pics[at]!); const old = useRef(src); const under = old.current
  useEffect(() => { setNear(false); const t = window.setTimeout(() => { old.current = src }, 900); return () => window.clearTimeout(t) }, [src])
  const aim = (e: React.PointerEvent | React.MouseEvent) => { const r = box.current!.getBoundingClientRect(); const x = e.clientX - r.left; const y = e.clientY - r.top; box.current!.style.setProperty('--ox', `${(x / r.width) * 100}%`); box.current!.style.setProperty('--oy', `${(y / r.height) * 100}%`); return { x, y, r } }
  const move = (e: React.PointerEvent) => { const l = lens.current!; if (e.pointerType !== 'mouse') { l.style.opacity = '0'; return } const { x, y, r } = aim(e); const i = box.current!.querySelector<HTMLImageElement>('.ph__now')!; const s = Math.max(r.width / 1200, r.height / 1500); const w = 1200 * s; const h = 1500 * s; const Z = 2.3; const R = 105
    l.style.opacity = '1'; l.style.transform = `translate(${x - R}px,${y - R}px)`; l.style.backgroundImage = `url("${i.currentSrc || i.src}")`; l.style.backgroundSize = `${w * Z}px ${h * Z}px`; l.style.backgroundPosition = `${-((x - (r.width - w) / 2) * Z - R)}px ${-((y - (r.height - h) / 2) * Z - R)}px` }
  return (
    <button ref={box} type="button" className="ph" data-near={near} aria-label={near ? 'Step back' : `Look closer at the ${p.name}`} aria-pressed={near} onPointerMove={move} onPointerLeave={() => { if (lens.current) lens.current.style.opacity = '0' }} onClick={(e) => { if (e.detail) aim(e); setNear((n) => !n); if (lens.current) lens.current.style.opacity = '0' }}>
      {under !== src && <img src={under} alt="" width={1200} height={1500} className="ph__was" />}
      <img key={`${p.id}${k}`} src={src} alt={`${p.name}: ${p.cloth.toLowerCase()}, ${p.gets.toLowerCase()}`} width={1200} height={1500} className="ph__now" data-first={k === 0} />
      <span ref={lens} className="ph__lens" aria-hidden="true" />
    </button>
  )
}
