/** "Let coffee find you." Two cups peer through a hole in the page and follow whatever you are typing. */
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { AREAS, BRANCHES, area, type Place } from '../data/places'
import { SHOP } from '../config'
import { naira } from '../lib/money'
import { MAX_KM, km, quote } from '../lib/order'
import { get, set, useStore } from '../lib/store'
import { gsap, reduced } from '../lib/motion'
import { img } from '../lib/img'
import { sfx } from '../lib/sound'
import { go } from '../lib/route'
import { Icon } from '../components/Icon'
import '../styles/finder.css'

export function Finder() {
  const saved = useStore((s) => s.area)
  const place = area(saved)
  const q = useMemo(() => (place ? quote(place) : null), [place])
  const [text, setText] = useState(place?.name ?? '')
  const [open, setOpen] = useState(false)
  const [hot, setHot] = useState(0)
  const [note, setNote] = useState('')
  const id = useId()
  const stage = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const wants = text.trim().toLowerCase()
  const list = useMemo(() => {
    if (!wants || wants === place?.name.toLowerCase()) return AREAS.filter((a) => ['yaba-a', 'ikeja-a', 'lekki-a', 'surulere', 'vi-a', 'gbagada'].includes(a.id))
    return AREAS.filter((a) => a.name.toLowerCase().includes(wants)).slice(0, 6)
  }, [wants, place])

  // The eyes. They watch the pointer, the caret while you type, and blink when they feel like it.
  useEffect(() => {
    const el = stage.current
    if (!el || reduced()) return
    const eyes = [...el.querySelectorAll<HTMLElement>('.eye')].map((e) => ({ e, x: gsap.quickTo(e.querySelector('.pupil')!, 'x', { duration: 0.5, ease: 'power3' }), y: gsap.quickTo(e.querySelector('.pupil')!, 'y', { duration: 0.5, ease: 'power3' }), mx: gsap.quickTo(e, 'x', { duration: 0.8, ease: 'power3' }), my: gsap.quickTo(e, 'y', { duration: 0.8, ease: 'power3' }) }))
    let here = false
    const lookAt = (x: number, y: number) => {
      for (const { e, x: px, y: py, mx, my } of eyes) {
        const b = e.getBoundingClientRect()
        const dx = x - (b.left + b.width / 2), dy = y - (b.top + b.height / 2)
        const d = Math.hypot(dx, dy) || 1
        const k = Math.min(1, d / 260)
        px((dx / d) * k * b.height * 0.17)
        py((dy / d) * k * b.height * 0.17)
        mx((dx / d) * k * 12)
        my((dy / d) * k * 9)
      }
    }
    const caret = () => {
      const f = input.current
      if (!f || document.activeElement !== f) return false
      const b = f.getBoundingClientRect()
      lookAt(b.left + Math.min(b.width - 20, 18 + (f.selectionStart ?? 0) * 12), b.top + b.height / 2)
      return true
    }
    const move = (e: PointerEvent) => { if (here && !caret()) lookAt(e.clientX, e.clientY) }
    const io = new IntersectionObserver((all) => { const e = all.at(-1);
      here = !!e?.isIntersecting
      if (here) blink()
    }, { threshold: 0.3 })
    io.observe(el)
    let t = 0
    const blink = () => {
      clearTimeout(t)
      if (!here) return
      el.classList.remove('blink')
      void el.offsetWidth
      el.classList.add('blink')
      t = window.setTimeout(blink, 2600 + Math.random() * 3600)
    }
    const typed = () => requestAnimationFrame(caret)
    addEventListener('pointermove', move, { passive: true })
    input.current?.addEventListener('input', typed)
    input.current?.addEventListener('focus', typed)
    return () => { io.disconnect(); clearTimeout(t); removeEventListener('pointermove', move) }
  }, [])

  const choose = (a: Place) => {
    set({ area: a.id })
    setText(a.name)
    setOpen(false)
    setNote('')
    input.current?.blur()
    sfx.add()
    if (!reduced()) gsap.fromTo(stage.current!.querySelectorAll('.eye'), { scale: 1 }, { scale: 1.09, duration: 0.16, yoyo: true, repeat: 1, stagger: 0.06, ease: 'power2.out' })
  }

  const here = () => {
    const fail = () => setNote('We couldn’t get your location. Type your area instead.')
    if (!navigator.geolocation) return fail()
    setNote('Looking for you…')
    navigator.geolocation.getCurrentPosition((p) => {
      const me = { lat: p.coords.latitude, lng: p.coords.longitude }
      const near = [...AREAS].sort((a, b) => km(a, me) - km(b, me))[0]!
      if (km(near, me) > 25) setNote('You look like you’re outside Lagos. We only pour here for now.')
      else choose(near)
    }, fail, { timeout: 8000 })
  }

  return (
    <section className="finder" id="find" aria-labelledby="find-t">
      <p className="finder-ghost" aria-hidden="true">where?</p>
      <h2 id="find-t">Let coffee find you.</h2>
      <p className="finder-lead">Type your area. We’ll tell you how long, how much, and which shop it’s coming from.</p>

      <form className="finder-bar" role="search" onSubmit={(e) => { e.preventDefault(); const a = list[hot]; if (wants && a) choose(a) }}>
        <Icon name="pin" size={22} />
        <input
          ref={input} value={text} placeholder="Surulere, Lekki, Yaba…" aria-label="Your area in Lagos" autoComplete="off" spellCheck={false} enterKeyHint="search"
          role="combobox" aria-expanded={open} aria-controls={`${id}-l`} aria-activedescendant={open && list[hot] ? `${id}-${hot}` : undefined}
          onChange={(e) => { setText(e.target.value); setOpen(true); setHot(0); sfx.tick() }}
          onFocus={(e) => { setOpen(true); e.currentTarget.select() }}
          onBlur={() => setTimeout(() => setOpen(false), 160)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setHot((h) => Math.min(list.length - 1, h + 1)) }
            if (e.key === 'ArrowUp') { e.preventDefault(); setHot((h) => Math.max(0, h - 1)) }
            if (e.key === 'Escape') setOpen(false)
          }}
        />
        <button type="button" className="finder-here" onClick={here} aria-label="Use my location"><Icon name="here" size={22} /></button>
        {open && (
          <ul className="finder-list" id={`${id}-l`} role="listbox" aria-label="Areas">
            {list.map((a, i) => (
              <li key={a.id} id={`${id}-${i}`} role="option" aria-selected={i === hot} onPointerEnter={() => setHot(i)} onPointerDown={(e) => { e.preventDefault(); choose(a) }}>
                {a.name}<span className="num">{quote(a).tooFar ? 'pickup' : `${quote(a).from} min`}</span>
              </li>
            ))}
            {!list.length && <li className="finder-none">We don’t know “{text.trim()}” yet. Try the nearest big area.</li>}
          </ul>
        )}
      </form>
      <p className="finder-note" role="status">{note}</p>

      <div className="finder-hole" ref={stage}>
        <div className="finder-eyes" aria-hidden="true">
          {[0, 1].map((i) => (
            <span className="eye" key={i} data-i={i}>
              <img src={img('scene/eye')} alt="" draggable={false} loading="lazy" />
              <span className="iris"><span className="pupil" /></span>
              <span className="lid" />
            </span>
          ))}
        </div>
        <img className="finder-paper" src={img('scene/paper')} alt="" draggable={false} loading="lazy" />
      </div>

      <div className="finder-out" aria-live="polite">
        {place && q && (q.tooFar ? (
          <div className="slip" key={place.id}>
            <p className="big">Too far.</p>
            <p>{place.name} is {q.km} km from {q.shop.name}, and your latte would arrive cold. Pick it up instead, or build one for the road.</p>
            <button className="btn" onClick={() => { set({ way: 'pickup', shop: q.shop.id }); go('menu') }}>Order for pickup</button>
          </div>
        ) : (
          <div className="slip" key={place.id}>
            <p className="big num">{q.from}–{q.to} min</p>
            <p>To {place.name}, from our {q.shop.name} shop on {q.shop.street}, {q.km} km away.</p>
            <p className="slip-fee"><span>Delivery</span><b className="num">{naira(q.fee)}</b></p>
            <p className="slip-small">Free once your cup reaches {naira(SHOP.freeDeliveryAt)}.</p>
            <button className="btn" onClick={() => { if (get().way !== 'delivery') set({ way: 'delivery' }); go('menu') }}>Fill the cup <Icon name="arrow" /></button>
          </div>
        ))}
      </div>

      <ul className="finder-shops">
        {BRANCHES.map((b) => <li key={b.id}><b>{b.name}</b><span>{b.street}</span></li>)}
      </ul>
      <p className="sr">We deliver up to {MAX_KM} kilometres from each shop.</p>
    </section>
  )
}
