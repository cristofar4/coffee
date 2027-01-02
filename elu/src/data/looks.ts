/** the rails in the fitting room */
export type Rack = 'kaftans' | 'jeans' | 'casual'
export const RACKS: { id: Rack; name: string }[] = [{ id: 'kaftans', name: 'Kaftans' }, { id: 'jeans', name: 'Jeans' }, { id: 'casual', name: 'Casual' }]
/** piece: what you buy. worn: what else the person has on, which is not in the parcel. */
export interface Look { id: string; rack: Rack; piece: string; pics: string[]; worn?: string }
/**
 * Every picture is cut to the same height, with the head and the soles in the same place, so nobody jumps.
 * The order is dealt like cards: a kaftan, then jeans, then something casual.
 */
export const LOOKS: Look[] = [
  { id: 'harbour', rack: 'kaftans', piece: 'harbour', pics: ['harbour', 'harbour-2'] },
  { id: 'patch', rack: 'jeans', piece: 'patch-set', pics: ['patch-set', 'patch-set-2', 'patch-set-3'], worn: 'with a black roll-neck' },
  { id: 'mango', rack: 'casual', piece: 'mango-sweat', pics: ['mango-sweat'], worn: 'with brown cords' },
  { id: 'butter', rack: 'kaftans', piece: 'butter', pics: ['butter', 'butter-2'] },
  { id: 'straight', rack: 'jeans', piece: 'straight-jean', pics: ['straight-jean', 'straight-jean-2', 'straight-jean-3'], worn: 'with a long navy tee' },
  { id: 'court', rack: 'casual', piece: 'court-set', pics: ['court-set'] },
  { id: 'agbada', rack: 'kaftans', piece: 'agbada', pics: ['agbada'] },
  { id: 'flare', rack: 'jeans', piece: 'flare-jean', pics: ['flare'], worn: 'with the big stone tee' },
  { id: 'stripe', rack: 'casual', piece: 'stripe-shirt', pics: ['stripe-shirt'], worn: 'with sand trousers' },
  { id: 'royal', rack: 'kaftans', piece: 'royal', pics: ['royal', 'royal-2'] },
  { id: 'railway', rack: 'jeans', piece: 'railway-set', pics: ['railway-set'], worn: 'with a shirt and tie' },
  { id: 'pepper', rack: 'casual', piece: 'pepper-sweat', pics: ['pepper-sweat'], worn: 'with cream joggers' },
  { id: 'night', rack: 'kaftans', piece: 'night', pics: ['night', 'night-2'] },
  { id: 'curve', rack: 'jeans', piece: 'curve-jean', pics: ['curve-jean'], worn: 'with a loose black top' },
  { id: 'mint', rack: 'casual', piece: 'mint-tee', pics: ['mint-tee'], worn: 'with mint jeans' },
  { id: 'lagoon', rack: 'kaftans', piece: 'lagoon', pics: ['lagoon', 'lagoon-2'] },
  { id: 'rip', rack: 'jeans', piece: 'rip-short', pics: ['rip-short'], worn: 'with a striped vest and a red cap' },
  { id: 'wide', rack: 'casual', piece: 'wide-trouser', pics: ['wide', 'wide-2'], worn: 'with the big stone tee' },
  { id: 'rain', rack: 'kaftans', piece: 'rain', pics: ['rain', 'rain-2'] },
  { id: 'jacket', rack: 'jeans', piece: 'night-jacket', pics: ['night-jacket', 'night-jacket-2'], worn: 'with a white tee and blue jeans' },
  { id: 'sketch', rack: 'casual', piece: 'sketch-shirt', pics: ['sketch-shirt'], worn: 'with a white tee and cargo jeans' },
  { id: 'sky', rack: 'kaftans', piece: 'sky', pics: ['sky', 'sky-2'] },
  { id: 'stone', rack: 'jeans', piece: 'stone-jean', pics: ['stone-jean'], worn: 'with a black tee' },
  { id: 'crew', rack: 'casual', piece: 'crew-knit', pics: ['crew-knit'], worn: 'with black trousers' },
  { id: 'brick', rack: 'casual', piece: 'brick-shirt', pics: ['brick-shirt'], worn: 'with blue jeans' },
  { id: 'tee', rack: 'casual', piece: 'big-tee', pics: ['tee'] },
]
