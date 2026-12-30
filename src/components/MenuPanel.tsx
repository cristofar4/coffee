import { stage } from '../lib/order'
import { set, useStore } from '../lib/store'
import { sfx } from '../lib/sound'
import { go } from '../lib/route'
import { Icon } from './Icon'
import { LINKS } from './level'

const MORE = [{ to: 'shades', name: 'Pick a shade' }, { to: 'night', name: 'The Night Shift' }] as const

/** Phone menu. Same glass, same waterline trick. */
export function MenuPanel({ ghost = false }: { ghost?: boolean }) {
  const sound = useStore((s) => s.sound)
  const orders = useStore((s) => s.orders)
  const live = orders.find((o) => o.way !== 'table' && stage(o, Date.now()).p < 1)
  const to = (hash: string) => { set({ panel: 'bar' }); go(hash) }
  return (
    <div className="glass" role="dialog" aria-label="Site menu" inert={ghost || undefined}>
      <div className="glass-head">
        <button className="glass-sound" onClick={() => { set({ sound: !sound }); if (!sound) sfx.pop(3) }} data-first>
          <Icon name={sound ? 'sound' : 'mute'} /> {sound ? 'Sounds on' : 'Sounds off'}
        </button>
        <button className="glass-x" onClick={() => set({ panel: 'bar' })} aria-label="Close menu"><Icon name="close" /></button>
      </div>
      <nav className="glass-links" aria-label="Main">
        {[...LINKS, ...MORE].map((l) => <a key={l.to} href={`#${l.to}`} onClick={(e) => { e.preventDefault(); to(l.to) }}>{l.name}</a>)}
        {live && <a href={`#order-${live.no.toLowerCase()}`} onClick={() => set({ panel: 'bar' })}>Track my order</a>}
      </nav>
    </div>
  )
}
