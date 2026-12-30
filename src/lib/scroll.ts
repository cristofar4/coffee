/** Smooth wheel scrolling on desktops. Touch, trackless and reduced-motion visitors keep the browser's own. */
import Lenis from 'lenis'
import { finePointer, reduced } from './motion'

let lenis: Lenis | null = null
export function startScroll() {
  if (reduced() || !finePointer()) return () => {}
  lenis = new Lenis({ autoRaf: true, lerp: 0.115 })
  return () => { lenis?.destroy(); lenis = null }
}
/** Holds the page still while something is open over it. */
export function holdScroll(on: boolean) { on ? lenis?.stop() : lenis?.start() }

export function scrollTo(to: number | HTMLElement, smooth = true) {
  const calm = !smooth || reduced()
  // It measures the page a moment after it changes, which is too late when a short page has just become a long one.
  if (lenis) { lenis.resize(); lenis.scrollTo(to, { immediate: calm, force: true, duration: 1.15 }); return }
  if (typeof to === 'number') window.scrollTo({ top: to, behavior: calm ? 'instant' : 'smooth' })
  else to.scrollIntoView({ behavior: calm ? 'instant' : 'smooth', block: 'start' })
}
