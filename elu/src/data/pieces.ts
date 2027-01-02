export type Cat = 'kaftans' | 'denim' | 'dresses' | 'knits' | 'coats' | 'everyday'
export type Size = 'S' | 'M' | 'L' | 'XL' | 'XXL'
export const SIZES: Size[] = ['S', 'M', 'L', 'XL', 'XXL']

/** `short` is for narrow places, like the footer on a phone */
export const CATS: { id: Cat; name: string; short: string }[] = [
  { id: 'kaftans', name: 'Kaftans and senator', short: 'Kaftans' },
  { id: 'denim', name: 'Jeans and denim', short: 'Jeans' },
  { id: 'everyday', name: 'Casual', short: 'Casual' },
  { id: 'knits', name: 'Knits and sweats', short: 'Knits' },
  { id: 'dresses', name: 'Dresses', short: 'Dresses' },
  { id: 'coats', name: 'Coats and suits', short: 'Coats' },
]

export interface Piece {
  id: string
  name: string
  cat: Cat
  price: number
  /** what is in the parcel */
  gets: string
  cloth: string
  /** cloth weight, grams per square metre */
  gsm: number
  /** days to cut, sew and press one */
  days: number
  sizes: Size[]
  /** studio backdrop the piece was shot on */
  ground: string
  /** colour of the cloth: dyes its folded layer in the bag */
  dye: string
  /** pictures in img/piece, best first */
  pics: string[]
  words: string
  isNew?: boolean
}

const ALL = SIZES
const TO_XL: Size[] = ['S', 'M', 'L', 'XL']
const FROM_M: Size[] = ['M', 'L', 'XL', 'XXL']

export const PIECES: Piece[] = [
  { id: 'harbour', name: 'Harbour kaftan', cat: 'kaftans', price: 68000, gets: 'Tunic and trousers', cloth: 'Brushed cotton', gsm: 180, days: 3, sizes: ALL, ground: '#b9562f', dye: '#5f9be8', pics: ['harbour', 'harbour-b', 'harbour-c'], isNew: true, words: 'Short sleeves for hot afternoons. Diamonds are embroidered around the cuffs and hem, and the trousers match.' },
  { id: 'night', name: 'Night kaftan', cat: 'kaftans', price: 72000, gets: 'Tunic and trousers', cloth: 'Cotton twill', gsm: 210, days: 3, sizes: ALL, ground: '#cc9430', dye: '#2b2c33', pics: ['night', 'night-b'], words: 'Plain black, cut long, with one silver arch stitched on the pocket. It goes from the office to an owambe without changing.' },
  { id: 'royal', name: 'Royal kaftan', cat: 'kaftans', price: 76000, gets: 'Tunic and trousers', cloth: 'Cotton twill', gsm: 210, days: 4, sizes: ALL, ground: '#d9a08c', dye: '#1a46c4', pics: ['royal', 'royal-b'], isNew: true, words: 'The blue you see first in a room. White cross-stitch runs down the placket and across the pocket.' },
  { id: 'butter', name: 'Butter kaftan', cat: 'kaftans', price: 74000, gets: 'Tunic and trousers', cloth: 'Washed linen blend', gsm: 190, days: 4, sizes: ALL, ground: '#26348c', dye: '#ecc98c', pics: ['butter', 'butter-b'], words: 'Soft yellow with black star embroidery. The long hem moves when you walk.' },
  { id: 'rain', name: 'Rain kaftan', cat: 'kaftans', price: 66000, gets: 'Tunic and trousers', cloth: 'Chambray', gsm: 150, days: 3, sizes: ALL, ground: '#7c2b38', dye: '#8fbcd6', pics: ['rain', 'rain-b', 'rain-c'], words: 'Our lightest kaftan, in grey-blue chambray with three navy flowers at the chest and a drawstring neck.' },
  { id: 'lagoon', name: 'Lagoon kaftan', cat: 'kaftans', price: 72000, gets: 'Tunic and trousers', cloth: 'Cotton twill', gsm: 210, days: 4, sizes: ALL, ground: '#0f5059', dye: '#1fa6a6', pics: ['lagoon', 'lagoon-b', 'lagoon-c'], isNew: true, words: 'Teal cloth, white tile embroidery, and a pocket outlined in one unbroken line.' },
  { id: 'sky', name: 'Sky kaftan', cat: 'kaftans', price: 78000, gets: 'Tunic and trousers', cloth: 'Brushed cotton', gsm: 180, days: 5, sizes: ALL, ground: '#3b69ae', dye: '#a4cdf6', pics: ['sky', 'sky-b', 'sky-c'], words: 'Pale blue with a full tile of cross-stitch on the pocket. That pocket alone takes half a day.' },
  { id: 'agbada', name: 'Grand agbada', cat: 'kaftans', price: 185000, gets: 'Robe, tunic and trousers', cloth: 'Wool blend', gsm: 260, days: 9, sizes: FROM_M, ground: '#c05f2c', dye: '#76777a', pics: ['agbada', 'agbada-b', 'agbada-c'], words: 'Three pieces in charcoal grey, with a white embroidered front you can read across a hall. Weddings start when you arrive.' },
  { id: 'cocoa', name: 'Cocoa kaftan', cat: 'kaftans', price: 69000, gets: 'Tunic and trousers', cloth: 'Cotton twill', gsm: 210, days: 3, sizes: ALL, ground: '#d1ad84', dye: '#6a4231', pics: ['cocoa'], words: 'Deep brown with gold thread at the chest. Wear it with brown sandals and nothing else to think about.' },
  { id: 'wine', name: 'Wine kaftan', cat: 'kaftans', price: 82000, gets: 'Tunic and trousers', cloth: 'Cotton brocade', gsm: 230, days: 5, sizes: ALL, ground: '#d49c97', dye: '#8e1f49', pics: ['wine'], words: 'Brocade with a pattern you only see up close, and a white frame around the pocket.' },
  { id: 'cream', name: 'Cream kaftan', cat: 'kaftans', price: 64000, gets: 'Tunic and trousers', cloth: 'Linen blend', gsm: 190, days: 3, sizes: ALL, ground: '#5c3a2b', dye: '#f0e8cd', pics: ['cream'], words: 'Short sleeves in cream linen, with a brown vine climbing the chest.' },
  { id: 'pinstripe', name: 'Pinstripe kaftan', cat: 'kaftans', price: 70000, gets: 'Tunic and trousers', cloth: 'Shirting cotton', gsm: 140, days: 4, sizes: ALL, ground: '#857fc0', dye: '#f1ecc6', pics: ['pinstripe'], words: 'Gold stripes that meet at a corner in the middle of the chest. Matching them is the slow part.' },
  { id: 'navy', name: 'Navy kaftan', cat: 'kaftans', price: 69000, gets: 'Tunic and trousers', cloth: 'Cotton twill', gsm: 210, days: 3, sizes: ALL, ground: '#dfa94a', dye: '#232c52', pics: ['navy', 'navy-b'], words: 'Navy with small white stitches at the placket, pocket and buttoned cuffs.' },

  { id: 'crop-jacket', name: 'Cropped denim jacket', cat: 'denim', price: 58000, gets: 'Jacket', cloth: 'Raw denim', gsm: 400, days: 4, sizes: TO_XL, ground: '#a9bdd8', dye: '#2c4470', pics: ['crop-jacket', 'crop-jacket-b'], isNew: true, words: 'Cut to the waist in raw indigo. It starts stiff and ends up shaped like you.' },
  { id: 'flare-jean', name: 'Flare jean', cat: 'denim', price: 42000, gets: 'Jeans', cloth: 'Stretch denim', gsm: 320, days: 3, sizes: ALL, ground: '#c9b7a0', dye: '#5d7391', pics: ['flare-jean'], words: 'Close to the knee, then open. Leave the hem long and wear a heel, or cut it yourself.' },
  { id: 'tie-jean', name: 'Tie-waist jean', cat: 'denim', price: 46000, gets: 'Jeans with a belt', cloth: 'Washed denim', gsm: 340, days: 3, sizes: ALL, ground: '#d8763c', dye: '#9db9dc', pics: ['tie-jean'], words: 'High, loose and light blue, with a belt cut from the same cloth.' },
  { id: 'denim-dress', name: 'Denim shirt dress', cat: 'denim', price: 54000, gets: 'Dress', cloth: 'Soft denim', gsm: 260, days: 4, sizes: TO_XL, ground: '#d99a12', dye: '#6f8792', pics: ['denim-dress'], words: 'A big shirt that became a dress. Patches are sewn down the front by hand, so no two match.' },
  { id: 'straight-jean', name: 'Straight jean', cat: 'denim', price: 38000, gets: 'Jeans', cloth: 'Washed denim', gsm: 330, days: 3, sizes: ALL, ground: '#e0a63a', dye: '#3a4d78', pics: ['straight-jean', 'straight-jean-d', 'straight-jean-b', 'straight-jean-c'], isNew: true, words: 'Straight from hip to hem, with the edge left raw. Nothing to explain. Put it on.' },
  { id: 'railway-set', name: 'Railway denim set', cat: 'denim', price: 96000, gets: 'Jacket and jeans', cloth: 'Stonewashed denim', gsm: 380, days: 6, sizes: ALL, ground: '#b5482f', dye: '#7b8288', pics: ['railway-set', 'railway-set-b', 'railway-set-c'], isNew: true, words: 'A jacket and loose jeans cut from the same roll, so they fade together. Add a tie and people will ask questions.' },
  { id: 'patch-set', name: 'Half-and-half set', cat: 'denim', price: 118000, gets: 'Jacket and trousers', cloth: 'Denim and canvas', gsm: 400, days: 8, sizes: ALL, ground: '#2f5f4e', dye: '#6f9cc6', pics: ['patch-set', 'patch-set-b', 'patch-set-c'], isNew: true, words: 'Half blue denim, half tan canvas, closed with snaps down both sides. Undo a few and it changes shape.' },
  { id: 'stone-jean', name: 'Stone jean', cat: 'denim', price: 36000, gets: 'Jeans', cloth: 'Brushed denim', gsm: 300, days: 3, sizes: ALL, ground: '#8a94c8', dye: '#b3a68c', pics: ['stone-jean', 'stone-jean-c', 'stone-jean-b'], words: 'A slim jean the colour of dry sand. It gets on with every top you already own.' },
  { id: 'curve-jean', name: 'Curve jean', cat: 'denim', price: 44000, gets: 'Jeans', cloth: 'Stretch denim', gsm: 290, days: 3, sizes: ALL, ground: '#e8946a', dye: '#3d6fb8', pics: ['curve-jean', 'curve-jean-c', 'curve-jean-b'], isNew: true, words: 'Cut for the hips first and the waist second, so it does not gape at the back when you sit.' },
  { id: 'rip-short', name: 'Ripped jean shorts', cat: 'denim', price: 34000, gets: 'Shorts', cloth: 'Heavy denim', gsm: 360, days: 2, sizes: ALL, ground: '#d3b941', dye: '#4a3a2c', pics: ['rip-short', 'rip-short-c', 'rip-short-b'], words: 'Long, loose and ripped by hand above the knee. We did the damage so you do not have to.' },
  { id: 'night-jacket', name: 'Night denim jacket', cat: 'denim', price: 62000, gets: 'Jacket', cloth: 'Black denim', gsm: 390, days: 4, sizes: ALL, ground: '#c23a2b', dye: '#24262d', pics: ['night-jacket', 'night-jacket-b'], words: 'Black denim for warm nights. Sleeves up, collar open, a white tee under it, and you are ready.' },
  { id: 'powder-set', name: 'Powder set', cat: 'denim', price: 88000, gets: 'Jacket and trousers', cloth: 'Powder denim', gsm: 300, days: 5, sizes: ALL, ground: '#2f86a5', dye: '#b8c4e6', pics: ['powder-set'], words: 'A zip jacket and matching trousers, washed until the blue is almost lilac.' },

  { id: 'clay-dress', name: 'Clay shirt dress', cat: 'dresses', price: 48000, gets: 'Dress with a belt', cloth: 'Linen blend', gsm: 190, days: 3, sizes: ALL, ground: '#9fbfd8', dye: '#cf5a45', pics: ['clay-dress', 'clay-dress-b'], words: 'Coconut buttons, a tie belt and two pockets deep enough for a phone.' },
  { id: 'ink-dress', name: 'Ink-dot dress', cat: 'dresses', price: 56000, gets: 'Dress with a belt', cloth: 'Chiffon, lined', gsm: 110, days: 4, sizes: TO_XL, ground: '#d39a35', dye: '#e9e7e2', pics: ['ink-dress', 'ink-dress-b'], isNew: true, words: 'Black blots on white chiffon that lifts when you turn. It comes reversed, white on black, too.' },
  { id: 'rope-dress', name: 'Rope-belt dress', cat: 'dresses', price: 52000, gets: 'Dress and rope belt', cloth: 'Heavy linen', gsm: 220, days: 3, sizes: ALL, ground: '#4f86bd', dye: '#f4f1e9', pics: ['rope-dress'], words: 'White linen with a plaited rope belt. Crease it and it looks better.' },
  { id: 'lilac-dress', name: 'Lilac wrap dress', cat: 'dresses', price: 62000, gets: 'Dress', cloth: 'Crepe', gsm: 200, days: 5, sizes: ALL, ground: '#6d1a22', dye: '#c9aee4', pics: ['lilac-dress'], words: 'Wrapped and tied at the hip, cut for curves from the first pattern, not stretched to fit them later.' },

  { id: 'hoodie', name: 'Blank hoodie', cat: 'knits', price: 32000, gets: 'Hoodie', cloth: 'Loopback cotton', gsm: 420, days: 2, sizes: ALL, ground: '#e0752f', dye: '#e9ecef', pics: ['hoodie'], words: 'Heavy, undyed and waiting. Pick a dye and a few words and we finish it for you.' },
  { id: 'cable-knit', name: 'Cable knit', cat: 'knits', price: 49000, gets: 'Jumper', cloth: 'Wool and cotton', gsm: 520, days: 6, sizes: TO_XL, ground: '#c3c6ca', dye: '#dedbd5', pics: ['cable-knit'], words: 'For harmattan mornings, and for offices that set the AC to winter.' },
  { id: 'crew-knit', name: 'Black crew knit', cat: 'knits', price: 45000, gets: 'Jumper', cloth: 'Fine merino knit', gsm: 270, days: 4, sizes: ALL, ground: '#b9c4a0', dye: '#1c1c20', pics: ['crew-knit', 'crew-knit-b', 'crew-knit-c'], words: 'Thin, black and close to the body. Wear it alone, or under everything else on this page.' },
  { id: 'check-knit', name: 'Check knit', cat: 'knits', price: 38000, gets: 'Jumper', cloth: 'Fine cotton knit', gsm: 280, days: 4, sizes: ALL, ground: '#c9a200', dye: '#b59a1c', pics: ['check-knit'], words: 'Yellow, black and a thread of red, knitted in so it never peels off.' },
  { id: 'ember-knit', name: 'Ember knit', cat: 'knits', price: 41000, gets: 'Jumper', cloth: 'Brushed cotton knit', gsm: 300, days: 4, sizes: ALL, ground: '#e08a2e', dye: '#ef9a35', pics: ['ember-knit'], isNew: true, words: 'One jumper in four oranges, from peach to fire. Choose yours at the door.' },
  { id: 'sun-set', name: 'Sun tracksuit', cat: 'knits', price: 59000, gets: 'Cropped hoodie and joggers', cloth: 'Loopback cotton', gsm: 360, days: 3, sizes: ALL, ground: '#6fb7d6', dye: '#eeb21d', pics: ['sun-set'], isNew: true, words: 'A cropped hoodie and high joggers in full yellow. Made for basketball courts and bad weather.' },

  { id: 'cape-coat', name: 'Cape coat', cat: 'coats', price: 148000, gets: 'Coat', cloth: 'Double-faced wool', gsm: 560, days: 8, sizes: TO_XL, ground: '#b92c20', dye: '#1d1d20', pics: ['cape-coat'], words: 'One enormous black sweep with no lining to fuss over. Lift your arms and it fills the room.' },
  { id: 'wrap-coat', name: 'Wrap coat', cat: 'coats', price: 132000, gets: 'Coat with a belt', cloth: 'Brushed wool', gsm: 480, days: 7, sizes: ALL, ground: '#c9bfae', dye: '#b49a80', pics: ['wrap-coat'], words: 'A collar that folds to the shoulder and a belt that does the rest. For flights and cold cities.' },
  { id: 'trench', name: 'Moss trench', cat: 'coats', price: 156000, gets: 'Coat with a belt', cloth: 'Coated cotton', gsm: 340, days: 8, sizes: TO_XL, ground: '#8f7a62', dye: '#3f4a2b', pics: ['trench'], words: 'Dark green with a shine. Rain runs straight off it, which is useful here from April.' },
  { id: 'stone-suit', name: 'Stone suit', cat: 'coats', price: 140000, gets: 'Jacket and trousers', cloth: 'Linen and wool', gsm: 250, days: 7, sizes: ALL, ground: '#b9bec6', dye: '#cfc8be', pics: ['stone-suit'], words: 'Double-breasted, soft at the shoulder, and light enough for a church with no fan.' },

  { id: 'stripe-shirt', name: 'Stripe shirt', cat: 'everyday', price: 34000, gets: 'Shirt', cloth: 'Shirting cotton', gsm: 140, days: 2, sizes: ALL, ground: '#4d6b4f', dye: '#b9c3dc', pics: ['stripe-shirt', 'stripe-shirt-b', 'stripe-shirt-c'], isNew: true, words: 'Thin blue stripes on crisp cotton. Big enough to breathe in, sharp enough for a Monday.' },
  { id: 'court-set', name: 'Court set', cat: 'everyday', price: 46000, gets: 'T-shirt and shorts', cloth: 'Heavy jersey', gsm: 240, days: 3, sizes: ALL, ground: '#e2602c', dye: '#26272b', pics: ['court-set', 'court-set-b', 'court-set-c'], isNew: true, words: 'A heavy black tee and light shorts. For five-a-side, for errands, and for saying you will go to the gym.' },
  { id: 'mango-sweat', name: 'Mango sweatshirt', cat: 'everyday', price: 42000, gets: 'Sweatshirt', cloth: 'Brushed loopback', gsm: 380, days: 3, sizes: ALL, ground: '#5aa0b8', dye: '#ee8413', pics: ['mango-sweat', 'mango-sweat-b', 'mango-sweat-c'], isNew: true, words: 'The orange of a ripe mango, cut wide. Nobody will lose you in a crowd.' },
  { id: 'pepper-sweat', name: 'Pepper sweatshirt', cat: 'everyday', price: 42000, gets: 'Sweatshirt', cloth: 'Brushed fleece', gsm: 400, days: 3, sizes: ALL, ground: '#e6b9a9', dye: '#a8321f', pics: ['pepper-sweat', 'pepper-sweat-b', 'pepper-sweat-c'], words: 'Red as ground pepper and brushed soft on the inside. Good for night flights.' },
  { id: 'sketch-shirt', name: 'Sketch shirt', cat: 'everyday', price: 32000, gets: 'Shirt', cloth: 'Printed viscose', gsm: 130, days: 2, sizes: ALL, ground: '#c9584a', dye: '#c3cbdf', pics: ['sketch-shirt', 'sketch-shirt-b', 'sketch-shirt-c'], words: 'Short sleeves covered in brush marks, as if somebody tested every pen in the shop.' },
  { id: 'brick-shirt', name: 'Brick shirt', cat: 'everyday', price: 35000, gets: 'Shirt', cloth: 'Washed linen', gsm: 170, days: 2, sizes: ALL, ground: '#c9ae86', dye: '#b04a3c', pics: ['brick-shirt', 'brick-shirt-b', 'brick-shirt-c'], words: 'Brick red with a band collar. Tuck in one side and leave the other alone.' },
  { id: 'mint-tee', name: 'Mint tee', cat: 'everyday', price: 18000, gets: 'T-shirt', cloth: 'Soft jersey', gsm: 180, days: 2, sizes: ALL, ground: '#a23a58', dye: '#a9dbd6', pics: ['mint-tee', 'mint-tee-b', 'mint-tee-c'], words: 'A plain tee in pale mint, close at the arm. Plain is harder than it looks.' },
  { id: 'rose-shirt', name: 'Rose satin shirt', cat: 'everyday', price: 36000, gets: 'Shirt', cloth: 'Satin', gsm: 120, days: 2, sizes: ALL, ground: '#8b8073', dye: '#d8a8ac', pics: ['rose-shirt', 'rose-shirt-b'], words: 'Pink satin with a swing at the back. Tuck it, tie it or leave it open.' },
  { id: 'big-tee', name: 'Big stone tee', cat: 'everyday', price: 24000, gets: 'T-shirt', cloth: 'Heavy jersey', gsm: 260, days: 2, sizes: ALL, ground: '#9aa88a', dye: '#6b635b', pics: ['big-tee'], words: 'Long enough to be a dress, washed until it looks ten years old.' },
  { id: 'wide-trouser', name: 'Wide trouser', cat: 'everyday', price: 39000, gets: 'Trousers', cloth: 'Crepe suiting', gsm: 240, days: 3, sizes: ALL, ground: '#b7c4c9', dye: '#24242a', pics: ['wide-trouser', 'wide-trouser-b'], words: 'High waist, straight drop, no crease to iron back in.' },
]

const byId = new Map(PIECES.map((p) => [p.id, p]))
export const piece = (id: string): Piece | undefined => byId.get(id)
export const mustPiece = (id: string): Piece => {
  const p = byId.get(id)
  if (!p) throw new Error(`No piece called ${id}`)
  return p
}
export const catName = (c: Cat) => CATS.find((x) => x.id === c)?.name ?? c

export const img = (path: string) => `./img/${path}.webp`
export const cardPic = (p: Piece) => img(`card/${p.pics[0]}`)
export const bigPic = (name: string) => img(`piece/${name}`)

/** plain words people type, mapped to the pieces they mean */
const EXTRA: Record<string, string> = {
  agbada: 'wedding owambe party native robe grand grey gray eid church',
  night: 'black office party formal', harbour: 'blue hot summer short sleeve', royal: 'blue party eid',
  butter: 'yellow cream eid', rain: 'blue light hot breathable', lagoon: 'teal green turquoise eid', sky: 'blue pale eid church',
  cocoa: 'brown gold', wine: 'red burgundy maroon party', cream: 'white beige short sleeve', pinstripe: 'cream gold stripes', navy: 'blue dark office',
  'straight-jean': 'casual friday blue navy trousers', 'railway-set': 'casual two piece jean jacket trousers grey washed', 'patch-set': 'casual two piece jean jacket trousers blue brown tan party', 'stone-jean': 'casual friday brown beige khaki chinos trousers',
  'curve-jean': 'casual friday blue trousers skinny plus size', 'rip-short': 'casual knickers brown black three quarter summer', 'night-jacket': 'casual jean jacket black night out party',
  'stripe-shirt': 'blue white friday office', 'court-set': 'plain black tee tshirt t-shirt knickers two piece sport gym joggers', 'mango-sweat': 'orange hoodie jumper cold', 'pepper-sweat': 'red hoodie jumper cold', 'sketch-shirt': 'white blue print vintage short sleeve holiday beach', 'brick-shirt': 'red friday office', 'mint-tee': 'plain green blue tshirt t-shirt polo top', 'crew-knit': 'plain black sweater sweatshirt jumper cold office friday',
  'crop-jacket': 'casual jean jacket indigo blue', 'flare-jean': 'casual bootcut blue trousers', 'tie-jean': 'casual mom loose blue trousers', 'denim-dress': 'blue jean gown', 'powder-set': 'two piece lilac blue suit',
  'clay-dress': 'orange red gown work', 'ink-dress': 'black white polka dots gown party', 'rope-dress': 'white beach gown summer', 'lilac-dress': 'purple wedding guest gown party',
  hoodie: 'white custom print sweatshirt gift', 'cable-knit': 'white cream sweater cold office harmattan', 'check-knit': 'yellow plaid sweater cold office', 'ember-knit': 'orange sweater cold office', 'sun-set': 'yellow gym sweatpants joggers sport hoodie',
  'cape-coat': 'black cold travel drama', 'wrap-coat': 'beige camel cold office travel', trench: 'green rain raincoat', 'stone-suit': 'beige wedding groom office formal blazer',
  'rose-shirt': 'pink blouse office', 'big-tee': 'plain brown t-shirt tshirt oversized top', 'wide-trouser': 'black pants office',
}
/** small talk that says nothing about the clothes */
const SMALL = new Set('a an the i im my me we us to for of in on at and or with is it some something anything nice good new normal want need wear wearing clothes cloth outfit dressed please show find buy'.split(' '))
export function search(q: string, list: Piece[] = PIECES): Piece[] {
  const words = q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter((w) => w && !SMALL.has(w))
  if (!words.length) return q.trim() ? [] : list
  const scored = list.map((p) => {
    const name = p.name.toLowerCase(); const hay = `${name} ${p.cat} ${catName(p.cat)} ${p.cloth} ${p.gets} ${EXTRA[p.id] ?? ''}`.toLowerCase()
    let s = 0
    for (const w of words) {
      const stem = w.length > 4 ? w.replace(/s$/, '') : w
      if (name.split(' ').some((x) => x.startsWith(stem))) s += 3
      else if (hay.split(/[^a-z0-9]+/).some((x) => x.startsWith(stem))) s += 1
      else return { p, s: 0 }
    }
    return { p, s }
  })
  return scored.filter((x) => x.s > 0).sort((a, b) => b.s - a.s).map((x) => x.p)
}
