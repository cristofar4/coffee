/** The navbar cup, reachable from anywhere: drinks fly to it, sections make it slosh. */
import { cup as store } from './store'
import { sfx } from './sound'
import type { Line } from './order'

export interface CupHandle {
  /** The pill as it is on screen now. */
  rect(): DOMRect
  /** Where a new drink should land, in viewport pixels. */
  mouth(): { x: number; y: number }
  splash(x: number, force?: number): void
  /** Tells the bar where a drink has just come in, so the floating one carries on from there. */
  receive(x: number, y: number, vy: number): void
}
export const nav: { current: CupHandle | null } = { current: null }

export interface Flight { line: Omit<Line, 'key' | 'qty'>; qty: number; img: string; color: string; cutout?: boolean; from: DOMRect }
type Launch = (f: Flight) => void
type Drag = (f: Flight, e: PointerEvent) => void
let launch: Launch | null = null
let drag: Drag | null = null
export const onLaunch = (f: Launch | null) => { launch = f }
export const onDrag = (f: Drag | null) => { drag = f }

interface Look { src: string; tint: string; cutout?: boolean }

/** Throws a drink at the navbar. Falls back to simply adding it. */
export function pour(line: Flight['line'], v: Look, from?: Element | null, qty = 1) {
  if (from && launch) launch({ line, qty, img: v.src, color: v.tint, cutout: v.cutout, from: from.getBoundingClientRect() })
  else { store.add(line, qty); sfx.add() }
}

/**
 * Lets you pick a drink up and carry it to the navbar. Starts after a small move with a mouse, or a short hold on touch,
 * so taps and scrolling keep working.
 */
export function carry(e: React.PointerEvent<HTMLElement>, line: Flight['line'], v: Look) {
  if (e.button) return
  const el = e.currentTarget
  const start = { x: e.clientX, y: e.clientY }
  const touch = e.pointerType !== 'mouse'
  let timer = 0
  const begin = (m: PointerEvent) => {
    stop()
    if (touch) { navigator.vibrate?.(12); el.setPointerCapture?.(m.pointerId) }
    // Swallow the click that follows a drag, and stop the page scrolling under a finger.
    const eat = (c: Event) => { c.stopPropagation(); c.preventDefault() }
    const hold = (t: TouchEvent) => t.preventDefault()
    addEventListener('click', eat, { capture: true, once: true })
    addEventListener('touchmove', hold, { passive: false })
    addEventListener('pointerup', () => { removeEventListener('touchmove', hold); setTimeout(() => removeEventListener('click', eat, { capture: true }), 60) }, { once: true })
    drag?.({ line, qty: 1, img: v.src, color: v.tint, cutout: v.cutout, from: el.getBoundingClientRect() }, m)
  }
  const move = (m: PointerEvent) => {
    const d = Math.hypot(m.clientX - start.x, m.clientY - start.y)
    if (touch ? d > 10 : false) stop()
    else if (!touch && d > 8) begin(m)
  }
  const stop = () => {
    clearTimeout(timer)
    removeEventListener('pointermove', move)
    removeEventListener('pointerup', stop)
    removeEventListener('pointercancel', stop)
  }
  addEventListener('pointermove', move)
  addEventListener('pointerup', stop)
  addEventListener('pointercancel', stop)
  if (touch) timer = window.setTimeout(() => begin(e.nativeEvent), 380)
}
