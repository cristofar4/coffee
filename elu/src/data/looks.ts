export interface Look { id: string; who: 'him' | 'her'; piece: string; pics: string[]; worn?: string }
/** Every picture is cut to the same height, with the head and the soles in the same place, so nobody jumps. */
export const LOOKS: Look[] = [
  { id: 'harbour', who: 'him', piece: 'harbour', pics: ['harbour', 'harbour-2'] },
  { id: 'butter', who: 'him', piece: 'butter', pics: ['butter', 'butter-2'] },
  { id: 'agbada', who: 'him', piece: 'agbada', pics: ['agbada'] },
  { id: 'her-flare', who: 'her', piece: 'flare-jean', pics: ['her-flare'], worn: 'worn with the big stone tee' },
  { id: 'royal', who: 'him', piece: 'royal', pics: ['royal', 'royal-2'] },
  { id: 'night', who: 'him', piece: 'night', pics: ['night', 'night-2'] },
  { id: 'her-wide', who: 'her', piece: 'wide-trouser', pics: ['her-wide', 'her-wide-2'], worn: 'worn with the big stone tee' },
  { id: 'lagoon', who: 'him', piece: 'lagoon', pics: ['lagoon', 'lagoon-2'] },
  { id: 'rain', who: 'him', piece: 'rain', pics: ['rain', 'rain-2'] },
  { id: 'her-tee', who: 'her', piece: 'big-tee', pics: ['her-tee'] },
  { id: 'sky', who: 'him', piece: 'sky', pics: ['sky', 'sky-2'] },
]
