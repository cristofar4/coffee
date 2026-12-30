import { useSyncExternalStore } from 'react'
import type { WorldId } from '../data/drinks'
import { isItem } from '../data/drinks'
import { addLine, setQty, type Booking, type Contact, type Line, type Order, type Way } from './order'

export interface State {
  lines: Line[]
  area: string | null
  way: Way
  shop: string
  /** "Now" or a clock time. */
  when: string
  booking: Booking | null
  /** Send the same order again every week. */
  weekly: boolean
  saved: string[]
  orders: Order[]
  contact: Contact
  sound: boolean
  // not remembered between visits
  panel: 'bar' | 'cup' | 'menu'
  product: string | null
  film: boolean
  world: WorldId
}

const KEY = 'bloop:v1'
const KEEP = ['lines', 'area', 'way', 'shop', 'booking', 'weekly', 'saved', 'orders', 'contact', 'sound'] as const

const fresh: State = {
  lines: [], area: null, way: 'delivery', shop: 'yaba', when: 'Now', booking: null, weekly: false, saved: [], orders: [],
  contact: { name: '', phone: '', address: '' }, sound: true, panel: 'bar', product: null, film: false, world: 'crumble',
}

function load(): State {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<State>
    const s = { ...fresh, ...raw }
    // A saved cup may mention a drink that has since left the menu.
    s.lines = (s.lines ?? []).filter((l) => l.build || isItem(l.id))
    s.orders = (s.orders ?? []).filter((o) => o.lines.every((l) => l.build || isItem(l.id)))
    return s
  } catch {
    return fresh
  }
}

let state: State = typeof localStorage === 'undefined' ? fresh : load()
const subs = new Set<() => void>()

export const get = () => state
export function set(patch: Partial<State> | ((s: State) => Partial<State>)) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) }
  try {
    localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(KEEP.map((k) => [k, state[k]]))))
  } catch { /* private mode: the shop still works, it just forgets */ }
  subs.forEach((f) => f())
}
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }
export const useStore = <T,>(pick: (s: State) => T): T => useSyncExternalStore(subscribe, () => pick(state))
export const onChange = subscribe

export const cup = {
  add: (l: Omit<Line, 'key' | 'qty'>, qty = 1) => set((s) => ({ lines: addLine(s.lines, l, qty) })),
  qty: (key: string, qty: number) => set((s) => ({ lines: setQty(s.lines, key, qty) })),
  clear: () => set({ lines: [] }),
}
export const toggleSaved = (id: string) =>
  set((s) => ({ saved: s.saved.includes(id) ? s.saved.filter((x) => x !== id) : [...s.saved, id] }))
