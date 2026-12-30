export interface Place { id: string; name: string; lat: number; lng: number }
export interface Branch extends Place { street: string; seats: string; photo: string }

/** Concept shops on real streets. */
export const BRANCHES: Branch[] = [
  { id: 'yaba', name: 'Yaba', street: 'Herbert Macaulay Way', lat: 6.5095, lng: 3.3711, seats: 'Long tables, loud playlist', photo: 'places/yaba' },
  { id: 'lekki', name: 'Lekki Phase 1', street: 'Admiralty Way', lat: 6.4474, lng: 3.4723, seats: 'Garden out the back', photo: 'places/lekki' },
  { id: 'ikeja', name: 'Ikeja GRA', street: 'Isaac John Street', lat: 6.5833, lng: 3.3583, seats: 'Window seats, good for people-watching', photo: 'places/ikeja' },
  { id: 'vi', name: 'Victoria Island', street: 'Adeola Odeku Street', lat: 6.4281, lng: 3.4219, seats: 'Quiet corner, fast Wi-Fi', photo: 'places/vi' },
]

export const AREAS: Place[] = [
  { id: 'agege', name: 'Agege', lat: 6.618, lng: 3.321 },
  { id: 'ajah', name: 'Ajah', lat: 6.467, lng: 3.57 },
  { id: 'apapa', name: 'Apapa', lat: 6.448, lng: 3.359 },
  { id: 'chevron', name: 'Chevron', lat: 6.44, lng: 3.535 },
  { id: 'ebute', name: 'Ebute Metta', lat: 6.487, lng: 3.379 },
  { id: 'festac', name: 'Festac Town', lat: 6.466, lng: 3.283 },
  { id: 'gbagada', name: 'Gbagada', lat: 6.557, lng: 3.39 },
  { id: 'ikeja-a', name: 'Ikeja', lat: 6.6018, lng: 3.3515 },
  { id: 'ikoyi', name: 'Ikoyi', lat: 6.452, lng: 3.435 },
  { id: 'ikorodu', name: 'Ikorodu', lat: 6.619, lng: 3.51 },
  { id: 'isolo', name: 'Isolo', lat: 6.535, lng: 3.323 },
  { id: 'ketu', name: 'Ketu', lat: 6.597, lng: 3.392 },
  { id: 'island', name: 'Lagos Island', lat: 6.455, lng: 3.394 },
  { id: 'lekki-a', name: 'Lekki Phase 1', lat: 6.4478, lng: 3.4737 },
  { id: 'magodo', name: 'Magodo', lat: 6.617, lng: 3.38 },
  { id: 'maryland', name: 'Maryland', lat: 6.572, lng: 3.366 },
  { id: 'mushin', name: 'Mushin', lat: 6.527, lng: 3.354 },
  { id: 'ogba', name: 'Ogba', lat: 6.629, lng: 3.341 },
  { id: 'ojodu', name: 'Ojodu Berger', lat: 6.639, lng: 3.363 },
  { id: 'oniru', name: 'Oniru', lat: 6.433, lng: 3.448 },
  { id: 'oshodi', name: 'Oshodi', lat: 6.555, lng: 3.343 },
  { id: 'sangotedo', name: 'Sangotedo', lat: 6.473, lng: 3.637 },
  { id: 'surulere', name: 'Surulere', lat: 6.4969, lng: 3.3534 },
  { id: 'vi-a', name: 'Victoria Island', lat: 6.4295, lng: 3.421 },
  { id: 'yaba-a', name: 'Yaba', lat: 6.5117, lng: 3.374 },
]
export const area = (id: string | null) => AREAS.find((a) => a.id === id) ?? null
export const branch = (id: string | null) => BRANCHES.find((b) => b.id === id) ?? null
