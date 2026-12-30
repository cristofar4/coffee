import { useSyncExternalStore } from 'react'
import { scrollTo } from './scroll'

/** Two real pages live on the hash; anything else is a place on the home page. */
export type Route = { page: 'home' } | { page: 'checkout' } | { page: 'order'; no: string }

const read = (): string => (typeof location === 'undefined' ? '' : location.hash.slice(1))
export function parse(hash: string): Route {
  if (hash === 'checkout') return { page: 'checkout' }
  if (hash.startsWith('order-')) return { page: 'order', no: hash.slice(6).toUpperCase() }
  return { page: 'home' }
}
const listen = (f: () => void) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }
export const useHash = () => useSyncExternalStore(listen, read)

let asked = false
/** Whether the last move came from a link here, and not from the browser's own back and forward. Reading it resets it. */
export const wasAsked = () => { const a = asked; asked = false; return a }

export function go(hash: string) {
  if (read() === hash) { land(); return }
  asked = true
  location.hash = hash
}
/** Scrolls to the section named in the address, if there is one. Says whether there was. */
export function land(smooth = true) {
  const hash = read()
  const el = hash ? document.getElementById(hash) : null
  if (!el) return false
  scrollTo(hash === 'top' ? 0 : el, smooth)
  return true
}
