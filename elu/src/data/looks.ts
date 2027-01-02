/** two racks: the kaftan rail and the casual rail */
export interface Look { id: string; rack: 'kaftans' | 'casual'; piece: string; pics: string[]; worn?: string }
/** Every picture is cut to the same height, with the head and the soles in the same place, so nobody jumps. */
export const LOOKS: Look[] = [
  { id: 'harbour', rack: 'kaftans', piece: 'harbour', pics: ['harbour', 'harbour-2'] },
  { id: 'butter', rack: 'kaftans', piece: 'butter', pics: ['butter', 'butter-2'] },
  { id: 'agbada', rack: 'kaftans', piece: 'agbada', pics: ['agbada'] },
  { id: 'flare', rack: 'casual', piece: 'flare-jean', pics: ['flare'], worn: 'worn with the big stone tee' },
  { id: 'royal', rack: 'kaftans', piece: 'royal', pics: ['royal', 'royal-2'] },
  { id: 'night', rack: 'kaftans', piece: 'night', pics: ['night', 'night-2'] },
  { id: 'wide', rack: 'casual', piece: 'wide-trouser', pics: ['wide', 'wide-2'], worn: 'worn with the big stone tee' },
  { id: 'lagoon', rack: 'kaftans', piece: 'lagoon', pics: ['lagoon', 'lagoon-2'] },
  { id: 'rain', rack: 'kaftans', piece: 'rain', pics: ['rain', 'rain-2'] },
  { id: 'tee', rack: 'casual', piece: 'big-tee', pics: ['tee'] },
  { id: 'sky', rack: 'kaftans', piece: 'sky', pics: ['sky', 'sky-2'] },
]
