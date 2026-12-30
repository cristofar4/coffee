import gsap from 'gsap'
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'

gsap.defaults({ ease: 'power3.out', duration: 0.6 })
// Not every drink has clouds or an arm, so some targets are meant to be empty.
gsap.config({ nullTargetWarn: false })
export { gsap }

const still = typeof matchMedia === 'undefined' ? null : matchMedia('(prefers-reduced-motion: reduce)')
export const reduced = () => still?.matches ?? false
export const finePointer = () => typeof matchMedia !== 'undefined' && matchMedia('(hover: hover) and (pointer: fine)').matches

/** Runs GSAP code scoped to an element and undoes all of it on unmount. */
export function useGsap(scope: RefObject<HTMLElement | null>, run: () => void | (() => void), deps: unknown[] = []) {
  useLayoutEffect(() => {
    let extra: void | (() => void)
    const ctx = gsap.context(() => { extra = run() }, scope.current ?? undefined)
    return () => { extra?.(); ctx.revert() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

/** Calls back every frame while the element is on screen. */
export function useFrame(ref: RefObject<Element | null>, tick: (dt: number, t: number) => void, on = true) {
  const fn = useRef(tick)
  fn.current = tick
  useEffect(() => {
    const el = ref.current
    if (!el || !on) return
    let raf = 0
    let last = 0
    const loop = (t: number) => { fn.current(last ? Math.min(0.05, (t - last) / 1000) : 1 / 60, t / 1000); last = t; raf = requestAnimationFrame(loop) }
    const io = new IntersectionObserver((all) => { const e = all.at(-1);
      cancelAnimationFrame(raf)
      last = 0
      if (e?.isIntersecting) raf = requestAnimationFrame(loop)
    }, { rootMargin: '80px' })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [ref, on])
}

export function useMedia(q: string) {
  const [hit, setHit] = useState(() => (typeof matchMedia === 'undefined' ? false : matchMedia(q).matches))
  useEffect(() => {
    const m = matchMedia(q)
    const f = () => setHit(m.matches)
    f()
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [q])
  return hit
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t

export const rgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
export const blend = (a: string, b: string, t: number) => {
  const [x, y] = [rgb(a), rgb(b)]
  return `#${x.map((v, i) => Math.round(mix(v, y[i]!, t)).toString(16).padStart(2, '0')).join('')}`
}
/** 0 black, 1 white. */
export const light = (hex: string) => { const [r, g, b] = rgb(hex); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 }
/** Dark or light type, whichever is easier to read on this colour. */
export const ink = (hex: string) => {
  const [r, g, b] = rgb(hex).map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.186 ? '#1e1310' : '#f5f6f4'
}
