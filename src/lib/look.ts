import type { CSSProperties } from 'react'
import { ICES, MILKS, SHOTS, SIZES, SWEETS, item, type Build, type Item } from '../data/drinks'
import { WORLDS } from '../data/worlds'
import type { Line } from './order'
import { img } from './img'
import { blend, light } from './motion'

const name = <T extends { id: string | number; name: string }>(list: readonly T[], id: T['id']) => list.find((o) => o.id === id)?.name ?? ''

/** How a cup line looks and reads, whether it came from the menu or was built on the strings. */
export function look(l: Pick<Line, 'id' | 'build' | 'size' | 'label'>) {
  if (l.build) return { src: img('drinks/swirl-s'), tint: '#e9dccd', cutout: true, title: l.label ? `${l.label}’s own` : 'Your own build', detail: buildWords(l.build).join(', ') }
  const it = item(l.id)
  return {
    src: img(it.cutout ? `${it.img}-s` : it.img), tint: it.cutout ? tint(it.id) : it.color, cutout: it.cutout, title: it.name,
    detail: [l.size && it.kind !== 'bite' ? name(SIZES, l.size) : '', l.label ? `for ${l.label}` : ''].filter(Boolean).join(', '),
  }
}
export const buildWords = (b: Build) => [name(SIZES, b.size), name(MILKS, b.milk), name(SHOTS, b.shots), name(ICES, b.ice), name(SWEETS, b.sweet)]

/** The pale version of each backdrop, for thumbnails. */
const TINT: Record<string, string> = { crumble: '#bfe0d2', swirl: '#e3e8e8', cloud: '#bfe5f7', velvet: '#f0b9b7', black: '#a9d8e3', cream: '#f6dcbc', coldbrew: '#ffdf93', shake: '#ffc2bc', malt: '#cfe6f2', road: '#f8d9ce' }
export const tint = (id: string) => TINT[id] ?? '#e9ecea'

/** The colours a cut-out drink stands on, as CSS variables. */
export function backdrop(m: Item) {
  const w = WORLDS.find((x) => x.id === m.world)
  const [from, to] = m.bg ?? (w ? [w.from, w.to] : [])
  return from ? ({ '--from': from, '--to': to } as CSSProperties) : undefined
}

/** A whole page in the colours of whatever comes first in the cup. */
export function room(l?: Pick<Line, 'id' | 'build'>) {
  const it = l && !l.build ? item(l.id) : null
  const w = WORLDS.find((x) => x.id === (it ? it.world : l ? 'swirl' : 'crumble'))
  const [from, to] = it?.bg ?? (w ? [w.from, w.to] : ['#f6d9ba', '#dd9c69'])
  return { '--from': from, '--to': to, '--on': light(blend(from, to, 0.5)) > 0.5 ? '#1e1310' : '#fff6ef' } as CSSProperties
}
