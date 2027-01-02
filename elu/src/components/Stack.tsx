import { img } from '../data/pieces'
import '../styles/stack.css'

export const HOLDS = 7
/**
 * A real hand with a real folded stack in it, one layer of cloth per garment.
 * The cloth was photographed, turned neutral, and is dyed here to the colour of what you ordered.
 */
export function Stack({ dyes, className = '' }: { dyes: { key: string; dye: string }[]; className?: string }) {
  const shown = dyes.slice(0, HOLDS); const more = dyes.length - shown.length
  return (
    <div className={`stack ${className}`} data-n={shown.length} role="img" aria-label={dyes.length ? `A hand holding ${dyes.length} folded ${dyes.length === 1 ? 'garment' : 'garments'}` : 'An empty open hand'}>
      <img className="stack__empty" src={img('bag/empty')} alt="" draggable={false} />
      <div className="stack__full">
        {shown.map((d, i) => (
          <span key={d.key} className="stack__layer" style={{ '--c': d.dye, '--src': `url(${new URL(img(`bag/l${i + 1}`), document.baseURI).href})`, zIndex: i * 2 + 1 } as React.CSSProperties}><i /></span>
        ))}
        {shown.length > 0 && <img className="stack__hand" src={img('bag/hand')} alt="" draggable={false} />}
      </div>
      {more > 0 && <span className="stack__more num">+{more} more</span>}
    </div>
  )
}
