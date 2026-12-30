import { EMBLEM, WORD } from '../data/brand'

const hole = ([x, y, r]: readonly [number, number, number]) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`

export const wordPath = WORD.body + WORD.holes.map(hole).join('')
export const emblemPath = EMBLEM.body + EMBLEM.holes.map(hole).join('')

export const Wordmark = ({ className = '' }: { className?: string }) => (
  <svg className={`wordmark ${className}`} viewBox={WORD.box.join(' ')} fill="currentColor" role="img" aria-label="Bloop">
    <path fillRule="evenodd" d={wordPath} />
    <circle className="wordmark-bubble" cx={WORD.bubble[0]} cy={WORD.bubble[1]} r={WORD.bubble[2]} />
  </svg>
)
export const Emblem = ({ className = '' }: { className?: string }) => (
  <svg className={`emblem ${className}`} viewBox={EMBLEM.box.join(' ')} fill="currentColor" aria-hidden="true">
    <path fillRule="evenodd" d={emblemPath} />
  </svg>
)
