import type { WorldId } from './drinks'

/** One floating ingredient. x and y run from -1 to 1 across the stage, s is size, r is degrees. */
export interface Bit { p: string; x: number; y: number; s: number; r: number; blur?: number; front?: boolean; say?: string; at?: [number, number]; teal?: boolean }
export interface World {
  id: WorldId
  word: string
  /** Width of the word in ems, so it can be fitted to the frame. */
  em: number
  pic: string
  from: string
  to: string
  on: string
  wordColor: string
  over?: boolean
  /** Nudges a photo whose drink is not in the middle of it, as a share of its width. */
  dx?: number
  /** A real hand pours milk in from the right. */
  arm?: boolean
  bits: Bit[]
}

export const WORLDS: World[] = [
  {
    id: 'crumble', word: 'crumble', em: 3.68, pic: 'drinks/frappe', from: '#2f9170', to: '#0e3b2f', on: '#f5f6f4', wordColor: '#f5f6f4',
    bits: [
      { p: 'cookie1', x: -0.5, y: -0.34, s: 1.5, r: -12, say: 'Cookie crumb', at: [-0.44, -0.4] },
      { p: 'honey1', x: 0.6, y: 0.12, s: 1.7, r: -4, front: true, say: 'Honey caramel', at: [0.44, -0.36] },
      { p: 'bean1', x: -0.33, y: 0.4, s: 0.66, r: 20, front: true, say: 'Two shots', at: [-0.42, 0.12] },
      { p: 'almond1', x: 0.62, y: -0.6, s: 0.62, r: 38, say: 'Toasted almond', at: [0.42, 0.12] },
      { p: 'bean4', x: 0.31, y: -0.24, s: 0.44, r: -30 },
      { p: 'bean3', x: -0.88, y: 0.06, s: 1.0, r: 40, blur: 5, front: true },
      { p: 'bean2', x: 0.9, y: -0.22, s: 0.62, r: 60, blur: 3 },
      { p: 'crumbs1', x: -0.24, y: -0.64, s: 1.2, r: 0 },
      { p: 'crumbs1', x: 0.36, y: 0.5, s: 0.9, r: 130, front: true },
      { p: 'cookie1', x: 1.0, y: 0.42, s: 1.7, r: 70, blur: 7, front: true },
    ],
  },
  {
    id: 'swirl', word: 'swirl', em: 2.32, pic: 'drinks/swirl', from: '#ffffff', to: '#d9dfdf', on: '#1e1310', wordColor: '#d2693c', arm: true,
    bits: [
      { p: 'ice1', x: -0.46, y: -0.08, s: 1.25, r: 8, say: 'Big ice', at: [-0.42, -0.3] },
      { p: 'ice2', x: 0.44, y: 0.36, s: 1.1, r: -14, front: true, say: 'More ice', at: [0.42, 0.14] },
      { p: 'bean1', x: -0.36, y: 0.38, s: 0.68, r: -24, front: true, say: 'Two shots', at: [-0.42, 0.14] },
      { p: 'bean5', x: 0.62, y: 0.12, s: 0.52, r: 80 },
      { p: 'bean3', x: 0.96, y: 0.34, s: 1.1, r: 50, blur: 6, front: true },
      { p: 'bean4', x: -0.84, y: -0.52, s: 0.7, r: 10, blur: 4 },
      { p: 'ice4', x: -0.98, y: 0.2, s: 1.5, r: 70, blur: 5, front: true },
      { p: 'bean2', x: -0.27, y: -0.62, s: 0.46, r: 24 },
    ],
  },
  {
    id: 'cloud', word: 'cloud', em: 2.44, pic: 'drinks/cloud', from: '#8fd6f5', to: '#2591d4', on: '#ffffff', wordColor: '#ffffff', dx: -0.11,
    bits: [
      { p: 'berry1', x: -0.47, y: -0.2, s: 1.35, r: -18, front: true, say: 'Strawberries', at: [-0.44, -0.34] },
      { p: 'berry1', x: 0.42, y: 0.1, s: 1.0, r: 26, front: true, say: 'More strawberries', at: [0.42, 0.12] },
      { p: 'cloud1p', x: 0.62, y: -0.42, s: 2.5, r: 2, say: 'Cold milk, whipped', at: [0.44, -0.34] },
      { p: 'cloud3', x: -0.62, y: -0.6, s: 2.1, r: -6 },
      { p: 'cloud1', x: -0.92, y: 0.02, s: 2.6, r: 0, blur: 2 },
      { p: 'berry1', x: 0.95, y: 0.04, s: 1.5, r: 52, blur: 6, front: true },
      { p: 'ice3', x: 0.27, y: -0.6, s: 0.74, r: 16, say: 'Ice', at: [-0.42, 0.12] },
    ],
  },
  {
    id: 'velvet', word: 'velvet', em: 2.88, pic: 'drinks/mocha', from: '#b3161f', to: '#360407', on: '#fff1ec', wordColor: '#ffb9a6', dx: 0.06,
    bits: [
      { p: 'cherry1', x: 0.46, y: -0.4, s: 1.35, r: 12, say: 'A little cherry', at: [0.42, -0.36] },
      { p: 'choc1', x: -0.48, y: -0.26, s: 1.3, r: -14, say: 'Dark chocolate', at: [-0.44, -0.32] },
      { p: 'choc2', x: 0.52, y: 0.24, s: 1.05, r: 24, front: true },
      { p: 'choc4', x: -0.62, y: 0.2, s: 1.1, r: -30, front: true },
      { p: 'bean2', x: -0.32, y: 0.5, s: 0.62, r: 40, front: true, say: 'Two shots', at: [-0.42, 0.12] },
      { p: 'choc3', x: 0.8, y: -0.08, s: 0.9, r: 10, say: 'Even more chocolate', at: [0.42, 0.12] },
      { p: 'choc1', x: 1.0, y: 0.38, s: 1.8, r: 60, blur: 7, front: true },
      { p: 'cherry1', x: -0.9, y: -0.46, s: 1.3, r: -24, blur: 5 },
      { p: 'bean4', x: -0.22, y: -0.64, s: 0.46, r: 0 },
    ],
  },
  {
    id: 'black', word: 'black', em: 2.47, pic: 'drinks/longblack', from: '#1b6d86', to: '#081826', on: '#eaf7f9', wordColor: '#7fd3e0', over: true,
    bits: [
      { p: 'monstera1', x: 0.6, y: -0.5, s: 3.3, r: -14, teal: true, say: 'Leaves not included', at: [0.54, -0.26] },
      { p: 'leaf4', x: -0.8, y: 0.12, s: 2.9, r: 150, teal: true },
      { p: 'leaf3', x: -0.94, y: -0.5, s: 2.3, r: 24, teal: true, blur: 2 },
      { p: 'bean1', x: -0.42, y: -0.44, s: 0.66, r: 30, say: 'Two shots', at: [-0.52, -0.2] },
      { p: 'bean5', x: -0.54, y: -0.16, s: 0.5, r: -60 },
      { p: 'bean3', x: 0.4, y: 0.44, s: 0.6, r: 80, front: true },
      { p: 'bean2', x: 0.55, y: 0.1, s: 0.66, r: -10, front: true },
      { p: 'bean4', x: 0.95, y: 0.32, s: 1.1, r: 20, blur: 6, front: true },
      { p: 'bean4', x: -0.27, y: 0.6, s: 0.52, r: 140, front: true },
    ],
  },
]
