/** Share of the glass that is coffee when the cup is empty, and how much more it takes to reach the free-delivery line. */
export const LEVEL = { empty: 0.17, room: 0.69 }

/** The bar's words sit between these two levels. */
export const WORDS = { low: 0.325, high: 0.64 }
/** Under this the coffee stays below the words, over it it clears them. One drink is usually enough. */
const TURN = 0.36
/** Where the surface settles in the bar. It passes the words on its way up but never rests on them, which would look like a line through the text. */
export function clearOfWords(level: number) {
  const { empty } = LEVEL, full = empty + LEVEL.room
  return level < TURN
    ? empty + ((level - empty) / (TURN - empty)) * (WORDS.low - empty)
    : WORDS.high + ((level - TURN) / (full - TURN)) * (full - WORDS.high)
}

/** The open menu is all links, so the coffee either covers every one of them or lies under them all. */
export const menuLevel = (drinks: number) => (drinks ? LEVEL.empty + LEVEL.room : 0.07)

/** Drinks floating in the bar overlap a little more on a phone. */
export const STEP = { phone: 26, wide: 34 }
export const slotWidth = (shown: number, more: number, step: number) => (shown ? (shown - 1) * step + 50 + (more > 0 ? 24 : 0) : 0)
/** How many of them there is room for. The bar never grows past the screen, however much is in the cup. */
export function floats(drinks: number, room: number, step: number, most = 5) {
  let n = Math.min(drinks, most)
  while (n > 0 && slotWidth(n, drinks - n, step) > room) n--
  return n
}

export const LINKS = [
  { to: 'menu', name: 'Menu' },
  { to: 'strings', name: 'Build your own' },
  { to: 'stay', name: 'Book a table' },
  { to: 'find', name: 'Find us' },
] as const
