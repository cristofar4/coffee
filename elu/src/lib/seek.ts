/** what was typed in the orbit, carried over to the shop page */
let q = ''
export const seek = { put: (s: string) => { q = s }, take: () => { const s = q; q = ''; return s } }
