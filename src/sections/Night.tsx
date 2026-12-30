/** One drink, only poured at night. The notch counts down to it, and the dots down the side are the hours. */
import { useEffect, useRef, useState } from 'react'
import { NIGHT } from '../data/drinks'
import { naira } from '../lib/money'
import { night } from '../lib/order'
import { img } from '../lib/img'
import { pour } from '../lib/cup'
import { look } from '../lib/look'
import { reduced } from '../lib/motion'
import { sfx } from '../lib/sound'
import { set, toggleSaved, useStore } from '../lib/store'
import { Icon } from '../components/Icon'
import '../styles/night.css'

const HOURS = [
  { t: '10pm', say: 'You said one episode.', at: '50% 74%', zoom: 1.02 },
  { t: '12am', say: 'It won’t let you sleep.', at: '46% 34%', zoom: 1.34 },
  { t: '2am', say: 'The kettle is the loudest thing in Lagos.', at: '52% 52%', zoom: 1.16 },
  { t: '4am', say: 'Last pour. Go to bed.', at: '40% 100%', zoom: 1.5 },
] as const
/** Beans on their way down: picture, x, size, seconds, head start, blur. */
const FALL = [
  ['bean1', 6, 64, 17, 3, 0], ['bean4', 17, 40, 23, 12, 2], ['bean3', 29, 92, 13, 6, 6], ['bean2', 41, 46, 20, 1, 0], ['bean4', 53, 58, 18, 14, 1],
  ['bean1', 66, 38, 25, 8, 2], ['bean3', 78, 60, 16, 4, 0], ['bean2', 90, 110, 12, 9, 7], ['bean4', 97, 50, 21, 16, 1],
] as const
const two = (n: number) => String(n).padStart(2, '0')

export function Night() {
  const saved = useStore((s) => s.saved.includes(NIGHT.id))
  const root = useRef<HTMLElement>(null)
  const pic = useRef<HTMLImageElement>(null)
  const [n, setN] = useState(() => night(new Date()))
  const [at, setAt] = useState(1)
  const [auto, setAuto] = useState(true)
  const [live, setLive] = useState(false)

  useEffect(() => {
    const io = new IntersectionObserver((all) => setLive(!!all.at(-1)?.isIntersecting), { threshold: 0.2 })
    io.observe(root.current!)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!live) return
    const id = setInterval(() => setN(night(new Date())), 1000)
    return () => clearInterval(id)
  }, [live])
  useEffect(() => {
    if (!live || !auto || reduced()) return
    const id = setInterval(() => setAt((i) => (i + 1) % HOURS.length), 4200)
    return () => clearInterval(id)
  }, [live, auto])

  const h = HOURS[at]!
  const film = () => { set({ film: true }); sfx.burst() }
  return (
    <section className="night panel clip" id="night" ref={root} data-live={live || undefined} data-at={at} aria-labelledby="night-t">
      <img className="night-back" src={img(NIGHT.img)} alt="" loading="lazy" />
      <div className="night-beans" aria-hidden="true">
        {FALL.map(([p, x, s, d, off, blur], i) => <img key={i} src={img(`parts/${p}`)} alt="" loading="lazy" style={{ left: `${x}%`, width: s, animationDuration: `${d}s`, animationDelay: `${-off}s`, filter: `brightness(0.62) blur(${blur}px)` }} />)}
      </div>

      <div className="night-notch">
        <Icon name="moon" />
        <p><span>{n.on ? 'Pouring now, closes in' : 'Opens in'}</span> <b className="num" role="timer">{two(Math.floor(n.left / 3600))}:{two(Math.floor(n.left / 60) % 60)}:{two(n.left % 60)}</b></p>
      </div>

      <div className="night-rail">
        <span className="night-line" aria-hidden="true" />
        <div role="group" aria-label="Hours of the night">
          {HOURS.map((x, i) => <button key={x.t} aria-pressed={i === at} aria-label={`${x.t}: ${x.say}`} onClick={() => { setAt(i); setAuto(false); sfx.cord(3 - i) }}><i /><span>{x.t}</span></button>)}
        </div>
        <span className="night-side" aria-hidden="true">After dark</span>
      </div>

      <div className="night-copy">
        <p className="night-say" key={at}>{h.say}</p>
        <h2 id="night-t">The<br />Night<br />Shift</h2>
        <div className="night-cta">
          <button className="btn night-red" onClick={() => pour({ id: NIGHT.id, size: 'm' }, look({ id: NIGHT.id }), pic.current)}>{n.on ? 'Add' : 'Order for tonight'} <span className="num">{naira(NIGHT.price)}</span></button>
          <button className="btn ghost" onClick={() => set({ product: NIGHT.id })}>What’s in it</button>
        </div>
        <p className="night-small">Ten to four, every night. Not for anyone with a nine o’clock.</p>
      </div>

      <div className="night-card">
        <div className="night-pic"><img ref={pic} src={img(NIGHT.img)} alt="A cup of coffee on roasted beans, with more beans falling into it" loading="lazy" style={{ objectPosition: h.at, transform: `scale(${h.zoom})`, transformOrigin: h.at }} /></div>
        <div className="night-top">
          <h3>The Night Shift</h3>
          <b className="night-hour num" key={h.t} aria-hidden="true">{h.t}</b>
          <p className="night-meta"><span>10pm to 4am</span><mark>4 shots</mark><span className="night-ml">350 ml</span><span>No milk</span></p>
          <p>If you meet it after midnight, cancel your morning.</p>
        </div>
        <div className="night-acts">
          <button className="night-play" onClick={film}><Icon name="play" size={18} /> Watch the film</button>
          <button className="night-round" aria-pressed={saved} aria-label="Save The Night Shift" onClick={() => { toggleSaved(NIGHT.id); sfx.pop(4) }}><Icon name="save" /></button>
          <button className="night-round last" aria-label="Open The Night Shift" onClick={() => set({ product: NIGHT.id })}><Icon name="open" /></button>
        </div>
      </div>
    </section>
  )
}
