import { useSyncExternalStore } from 'react'
import { CATS, piece, type Cat } from '../data/pieces'

export type Route =
  | { page: 'home'; at?: string }
  | { page: 'shop'; cat?: Cat }
  | { page: 'piece'; id: string }
  | { page: 'checkout' }
  | { page: 'order' }

/** Everything lives behind plain #names, so the built site works from any folder. */
const plain = (s: string) => { try { return decodeURIComponent(s) } catch { return '' } }
export function parse(hash: string): Route {
  const h = plain(hash.replace(/^#/, ''))
  if (h === 'shop') return { page: 'shop' }
  if (h.startsWith('shop-')) { const c = h.slice(5); return CATS.some((x) => x.id === c) ? { page: 'shop', cat: c as Cat } : { page: 'shop' } }
  if (h.startsWith('wear-') && piece(h.slice(5))) return { page: 'piece', id: h.slice(5) }
  if (h === 'checkout') return { page: 'checkout' }
  if (h === 'order') return { page: 'order' }
  return { page: 'home', ...(h ? { at: h } : {}) }
}
const sub = (f: () => void) => { window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f) }
let last = ''; let route: Route = { page: 'home' }
const snap = () => { const h = window.location.hash; if (h !== last) { last = h; route = parse(h) } return route }
export const useRoute = () => useSyncExternalStore(sub, snap, () => route)
export const wear = (id: string) => `#wear-${id}`
export function go(hash: string) { if (window.location.hash === hash) window.dispatchEvent(new HashChangeEvent('hashchange')); else window.location.hash = hash }
