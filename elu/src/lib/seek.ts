/** what was typed in the orbit, carried over to the shop page. Looking does not use it up: React may look twice before the page is really there. */
let q = ''
export const seek = { put: (s: string) => { q = s }, peek: () => q, clear: () => { q = '' } }
