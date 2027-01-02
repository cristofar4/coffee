/** Sample comments. Swap them for real ones when real parcels have been opened. */
export interface Said { id: string; name: string; face: string | null; piece: string; when: string; words: string; tint: string; mine?: boolean }
export const SAMPLE: Said[] = [
  { id: 's1', name: 'Tobi E.', face: '9', piece: 'agbada', when: 'Sunday', words: 'I went as a guest. They sat me at the high table.', tint: '#2a3bc4' },
  { id: 's2', name: 'Amaka O.', face: '2', piece: 'crop-jacket', when: 'Friday', words: 'Stiff for one week. Now it knows my shoulders.', tint: '#0b7d46' },
  { id: 's3', name: 'Ife A.', face: '1', piece: 'ink-dress', when: 'Friday', words: 'It lifts when I turn, so I keep turning.', tint: '#b04a08' },
  { id: 's4', name: 'Dayo K.', face: '4', piece: 'night', when: 'Tuesday', words: 'Office at nine, owambe at four. Same kaftan, nobody asked.', tint: '#5a6378' },
  { id: 's5', name: 'Kemi N.', face: '8', piece: 'lilac-dress', when: 'Last week', words: 'First wrap dress I have worn without a safety pin.', tint: '#7a3fbf' },
  { id: 's6', name: 'Zainab M.', face: '6', piece: 'check-knit', when: 'Last week', words: 'My aunty stopped lunch to ask where it came from.', tint: '#0c7480' },
]
const KEY = 'elu:said:1'
export function readMine(): Said[] { try { const v = JSON.parse(localStorage.getItem(KEY) ?? '[]') as Said[]; return Array.isArray(v) ? v.filter((x) => x && x.name && x.words && x.piece) : [] } catch { return [] } }
export function keepMine(list: Said[]) { try { localStorage.setItem(KEY, JSON.stringify(list)) } catch { /* private window: it lasts until you close it */ } }
