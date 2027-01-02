import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useRef, useState, type RefObject } from 'react'

gsap.registerPlugin(ScrollTrigger)
export { gsap, ScrollTrigger }
export const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** run a GSAP set-up inside a section and clean it up again */
export function useGsap(ref: RefObject<HTMLElement | null>, fn: (root: HTMLElement) => void | (() => void), deps: unknown[] = []) {
  useEffect(() => {
    const el = ref.current; if (!el) return
    let extra: void | (() => void)
    const ctx = gsap.context(() => { extra = fn(el) }, el)
    return () => { extra?.(); ctx.revert() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
/** true once the element has come near the screen; used to start heavy things late */
export function useNear<T extends HTMLElement>(margin = '60%'): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null); const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current; if (!el || near) return
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setNear(true); io.disconnect() } }, { rootMargin: margin })
    io.observe(el); return () => io.disconnect()
  }, [near, margin])
  return [ref, near]
}
/** is it on screen right now? loops stop when it is not */
export function useSeen(ref: RefObject<HTMLElement | null>, cb: (seen: boolean) => void) {
  useEffect(() => {
    const el = ref.current; if (!el) return
    const io = new IntersectionObserver((es) => cb(es[es.length - 1]!.isIntersecting)); io.observe(el); return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

/** the order arrow leaves the card and lands in the bag */
export function flyToBag(from: HTMLElement, dye: string) {
  const bags = [...document.querySelectorAll<HTMLElement>('[data-bag]')].filter((b) => { const r = b.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(b).visibility !== 'hidden' })
  const bag = bags[bags.length - 1]
  const bump = () => bags.forEach((b) => b.animate([{ scale: 1 }, { scale: 1.22 }, { scale: 1 }], { duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)' }))
  if (!bag || still()) { bump(); return }
  const a = from.getBoundingClientRect(); const b = bag.getBoundingClientRect()
  const el = document.createElement('div'); el.className = 'flyer'; el.style.background = dye
  el.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M20.600 3.200 3.900 9.900c-.9.400-.9 1.700.1 2l6.300 1.800c.4.100.7.400.8.800l1.800 6.300c.3 1 1.600 1 2 .1l6.700-16.700c.3-.7-.3-1.300-1-1Z"/></svg>'
  document.body.append(el)
  const x0 = a.left + a.width / 2; const y0 = a.top + a.height / 2; const x1 = b.left + b.width / 2; const y1 = b.top + b.height / 2
  const cx = (x0 + x1) / 2 + (x1 > x0 ? -60 : 60); const cy = Math.min(y0, y1) - 120 - Math.abs(x1 - x0) * 0.12
  const o = { p: 0 }; let px = x0; let py = y0
  gsap.to(o, { p: 1, duration: 0.85, ease: 'power2.in', onUpdate() {
    const p = o.p; const q = 1 - p; const x = q * q * x0 + 2 * q * p * cx + p * p * x1; const y = q * q * y0 + 2 * q * p * cy + p * p * y1
    const ang = (Math.atan2(y - py, x - px) * 180) / Math.PI + 45; px = x; py = y
    el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${p < 0.02 ? 0 : ang}deg) scale(${1 - p * 0.45})`
  }, onComplete() { el.remove(); bump() } })
}
