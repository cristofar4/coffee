/** what was typed in the orbit, carried over to the shop page. Looking does not use it up: React may look twice before the page is really there. */
let q = ''
export const seek = { put: (s: string) => { q = s }, peek: () => q, clear: () => { q = '' } }
/** the piece somebody wants to see worn, carried from its own page to the fitting room */
let want = ''
export const tryOn = { put: (id: string) => { want = id }, peek: () => want, clear: () => { want = '' } }
