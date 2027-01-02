import gsap from 'gsap'
import { useSyncExternalStore } from 'react'

/**
 * Day cloth and night dye.
 * t runs from 0 (undyed cotton) to 1 (indigo). Every colour on the page is mixed from it,
 * so dragging the switch takes the whole shop through dusk.
 */
export type Mode = 'day' | 'night'
export interface Theme { t: number; mode: Mode; from: Mode }
let th: Theme = { t: 0, mode: 'day', from: 'day' }
const subs = new Set<() => void>()
const KEY = 'elu:mode'
let tween: gsap.core.Tween | null = null

function paint(t: number, patch: Partial<Theme> = {}) {
  th = { ...th, ...patch, t }
  const root = document.documentElement
  root.style.setProperty('--t', t.toFixed(4))
  const dark = t > 0.5
  if ((root.dataset.mode === 'night') !== dark || !root.dataset.mode) {
    root.dataset.mode = dark ? 'night' : 'day'; root.style.colorScheme = dark ? 'dark' : 'light'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#10163a' : '#dfe5ec')
  }
  subs.forEach((f) => f())
}
export const theme = {
  get: () => th,
  sub: (f: () => void) => { subs.add(f); return () => { subs.delete(f) } },
  start() {
    let saved: string | null = null
    try { saved = localStorage.getItem(KEY) } catch { /* fine */ }
    const host = document.documentElement.dataset.theme
    const night = saved ? saved === 'night' : host === 'dark' ? true : host === 'light' ? false : window.matchMedia('(prefers-color-scheme: dark)').matches
    const mode: Mode = night ? 'night' : 'day'
    paint(night ? 1 : 0, { mode, from: mode })
    // a host page may switch its own theme later: follow it until the visitor has chosen here
    new MutationObserver(() => {
      let chosen: string | null = null
      try { chosen = localStorage.getItem(KEY) } catch { /* fine */ }
      const host = document.documentElement.dataset.theme
      if (!chosen && (host === 'dark' || host === 'light')) { tween?.kill(); const m: Mode = host === 'dark' ? 'night' : 'day'; paint(m === 'night' ? 1 : 0, { mode: m, from: m }) }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  },
  /** while a finger drags the switch */
  drag(t: number) { tween?.kill(); paint(Math.max(0, Math.min(1, t))) },
  go(mode: Mode) {
    tween?.kill()
    try { localStorage.setItem(KEY, mode) } catch { /* fine */ }
    const end = mode === 'night' ? 1 : 0; const o = { t: th.t }
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    th = { ...th, mode }
    tween = gsap.to(o, { t: end, duration: still ? 0 : 0.25 + 0.6 * Math.abs(end - th.t), ease: 'power2.inOut', onUpdate: () => paint(o.t), onComplete: () => paint(end, { from: mode, mode }) })
  },
  flip() { theme.go(th.mode === 'night' ? 'day' : 'night') },
}
export const useMode = () => useSyncExternalStore(theme.sub, () => th.mode, () => th.mode)
