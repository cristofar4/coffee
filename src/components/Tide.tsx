/** Between pages the screen fills with whatever is in the cup, then empties onto the next one. */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { gsap, reduced } from '../lib/motion'
import { liquidColor } from '../lib/liquid'
import { land, parse, useHash, wasAsked, type Route } from '../lib/route'
import { scrollTo } from '../lib/scroll'
import { sfx } from '../lib/sound'
import { get } from '../lib/store'
import '../styles/tide.css'

const same = (a: Route, b: Route) => a.page === b.page && (a.page !== 'order' || a.no === (b as typeof a).no)

export function Tide({ children }: { children: (r: Route) => ReactNode }) {
  const hash = useHash()
  const want = parse(hash)
  const [shown, setShown] = useState(want)
  const box = useRef<HTMLDivElement>(null)
  const run = useRef<gsap.core.Timeline | null>(null)
  const home = useRef(0) // where the front page was left
  const first = useRef(true)

  useEffect(() => {
    if (first.current) { first.current = false; if (hash) requestAnimationFrame(() => land(false)); return }
    const asked = wasAsked()
    if (same(want, shown)) { land(); return }
    if (shown.page === 'home') home.current = scrollY
    const swap = () => {
      flushSync(() => setShown(want))
      // A link goes where it says. Back and forward go to where you were.
      if (want.page !== 'home') scrollTo(0, false)
      else if (!asked && home.current) scrollTo(home.current, false)
      else if (!land(false)) scrollTo(home.current, false)
      document.querySelector<HTMLElement>('[data-page-title]')?.focus({ preventScroll: true })
    }
    run.current?.kill()
    if (reduced()) { swap(); return }
    const el = box.current!, [back, front] = [...el.querySelectorAll('path')] as [SVGPathElement, SVGPathElement]
    const W = innerWidth, H = innerHeight, amp = Math.min(70, W * 0.07)
    el.style.setProperty('--liquid', liquidColor(get().lines))
    el.style.display = 'block'
    const edge = (y: number, ph: number, a: number) => Array.from({ length: 65 }, (_, i) => `L${((W * i) / 64).toFixed(1)} ${(y + Math.sin((i / 64) * 7 + ph) * a + Math.sin((i / 64) * 15 - ph * 1.4) * a * 0.35).toFixed(1)}`).join('')
    const s = { up: 0, off: 0 }
    const draw = () => {
      const shape = (lead: number) => {
        const up = Math.min(1, Math.max(0, s.up * 1.12 - lead)), off = Math.min(1, Math.max(0, s.off * 1.12 - (0.12 - lead)))
        const top = H + amp * 1.4 - up * (H + amp * 2.8), low = H + amp * 1.4 - off * (H + amp * 2.8)
        // top edge there, bottom edge back
        return `M0 ${top}${edge(top, s.up * 4 + lead * 9, amp)}L${W} ${low}${off ? edge(low, s.off * 4 + lead * 9, amp).split('L').filter(Boolean).reverse().map((p) => `L${p}`).join('') : `L${W} ${H + 200}L0 ${H + 200}`}Z`
      }
      back.setAttribute('d', shape(0)); front.setAttribute('d', shape(0.12))
    }
    sfx.pour(0.55)
    run.current = gsap.timeline({ onUpdate: draw, onComplete: () => { el.style.display = 'none' } })
      .to(s, { up: 1, duration: 0.62, ease: 'power2.in' })
      .call(swap)
      .to(s, { off: 1, duration: 0.72, ease: 'power2.out' }, '+=0.12')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hash])

  return (
    <>
      {children(shown)}
      <div className="tide" ref={box} aria-hidden="true"><svg><path /><path /></svg></div>
    </>
  )
}
