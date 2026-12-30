export type Kind = 'hot' | 'iced' | 'blended' | 'bite'
export type WorldId = 'crumble' | 'swirl' | 'cloud' | 'velvet' | 'black'

export interface Item {
  id: string
  name: string
  /** One line that says what it tastes like. */
  note: string
  price: number
  kind: Kind
  /** Colour of the drink itself. Used for the paint chart, the navbar liquid and its thumbnail. */
  color: string
  /** The same colour in plain words. */
  shade: string
  /** 0 to 5. */
  strength: number
  /** Minutes at the bar. */
  ready: number
  img: string
  /** Where the subject sits, for cropping. */
  focus?: string
  /** The drink is cut out of its photo, so it can stand on a colour. */
  cutout?: boolean
  contains: string[]
  parts: string[]
  world?: WorldId
  /** Backdrop for a cut-out photo, from the light in the middle to the edge. */
  bg?: [string, string]
}

export const MENU: Item[] = [
  {
    id: 'crumble', name: 'Caramel Crumble', price: 6800, kind: 'blended', color: '#C08A5A', shade: 'Caramel brown', strength: 3, ready: 5,
    note: 'Iced coffee under whipped cream, honey caramel and cookie crumbs.',
    img: 'drinks/frappe', cutout: true, contains: ['Milk', 'Gluten'], parts: ['Two shots', 'Honey caramel', 'Whipped cream', 'Cookie crumb'], world: 'crumble',
  },
  {
    id: 'swirl', name: 'Slow Swirl', price: 5200, kind: 'iced', color: '#D9AE82', shade: 'Cream and coffee', strength: 3, ready: 3,
    note: 'Iced latte, poured milk last. Watch it before you stir it.',
    img: 'drinks/swirl', cutout: true, contains: ['Milk'], parts: ['Two shots', 'Cold milk', 'Big ice'], world: 'swirl',
  },
  {
    id: 'cloud', name: 'Strawberry Cloud', price: 6200, kind: 'blended', color: '#F07C9E', shade: 'Pink', strength: 0, ready: 5,
    note: 'Whole strawberries and cold milk, blended until it floats. No coffee unless you ask.',
    img: 'drinks/cloud', cutout: true, contains: ['Milk'], parts: ['Strawberries', 'Cold milk', 'Ice'], world: 'cloud',
  },
  {
    id: 'velvet', name: 'Velvet Mocha', price: 6500, kind: 'blended', color: '#6B3A2A', shade: 'Dark chocolate', strength: 4, ready: 6,
    note: 'Dark chocolate, espresso and a little cherry, with a wafer to stir it.',
    img: 'drinks/mocha', cutout: true, contains: ['Milk', 'Gluten', 'Soya'], parts: ['Two shots', 'Dark chocolate', 'Whipped cream', 'Cherry'], world: 'velvet',
  },
  {
    id: 'black', name: 'Long Black', price: 3500, kind: 'hot', color: '#24110A', shade: 'Black', strength: 5, ready: 3,
    note: 'Two shots over hot water. Nothing to hide behind.',
    img: 'drinks/longblack', cutout: true, contains: [], parts: ['Two shots', 'Hot water'], world: 'black',
  },
  {
    id: 'flat', name: 'Flat White', price: 4200, kind: 'hot', color: '#C99A6B', shade: 'Light brown', strength: 4, ready: 4,
    note: 'Short, strong and silky. More coffee than milk, only just.',
    img: 'menu/flat', focus: '50% 62%', contains: ['Milk'], parts: ['Two shots', 'Steamed milk'],
  },
  {
    id: 'latte', name: 'Vanilla Latte', price: 4500, kind: 'hot', color: '#E3C6A3', shade: 'Pale cream', strength: 2, ready: 4,
    note: 'Real vanilla, a long pour of milk, a gentle morning.',
    img: 'menu/latte', focus: '50% 45%', contains: ['Milk'], parts: ['One shot', 'Steamed milk', 'Vanilla'],
  },
  {
    id: 'cappuccino', name: 'Cappuccino', price: 4300, kind: 'hot', color: '#D8B48B', shade: 'Milky brown', strength: 3, ready: 4,
    note: 'Thick foam that leaves a moustache. That is the point.',
    img: 'menu/cappuccino', focus: '50% 55%', contains: ['Milk'], parts: ['Two shots', 'Milk foam', 'Cocoa'],
  },
  {
    id: 'cortado', name: 'Cortado', price: 3800, kind: 'hot', color: '#B27A4C', shade: 'Golden brown', strength: 4, ready: 3,
    note: 'Half espresso, half warm milk, gone in four sips.',
    img: 'menu/cortado', focus: '50% 60%', contains: ['Milk'], parts: ['Two shots', 'Warm milk'],
  },
  {
    id: 'espresso', name: 'Espresso', price: 2800, kind: 'hot', color: '#5A2D14', shade: 'Dark brown', strength: 5, ready: 2,
    note: 'Two sips. You will know about it.',
    img: 'menu/espresso', focus: '50% 55%', contains: [], parts: ['One double shot'],
  },
  {
    id: 'cream', name: 'Cinnamon Drift', price: 5400, kind: 'hot', color: '#D9B48C', shade: 'Milky brown', strength: 3, ready: 5,
    note: 'Hot latte under a snowdrift of cream, with a cinnamon stick to dig with.',
    img: 'drinks/cream', cutout: true, contains: ['Milk'], parts: ['Two shots', 'Whipped cream', 'Cinnamon'], bg: ['#fbe3c4', '#e0a266'],
  },
  {
    id: 'coldbrew', name: 'Night Bus Cold Brew', price: 4800, kind: 'iced', color: '#4A1A10', shade: 'Very dark brown', strength: 5, ready: 2,
    note: 'Steeped for sixteen hours and poured over ice. Smooth, then sudden.',
    img: 'drinks/coldbrew', cutout: true, contains: [], parts: ['Cold brew', 'Ice'], bg: ['#ffdb7e', '#f0a324'],
  },
  {
    id: 'matcha', name: 'Matcha Latte', price: 5800, kind: 'hot', color: '#9DB35A', shade: 'Green', strength: 2, ready: 4,
    note: 'Whisked to order, grassy and a little sweet.',
    img: 'menu/matcha', focus: '42% 55%', contains: ['Milk'], parts: ['Stone-ground matcha', 'Steamed milk'],
  },
  {
    id: 'boba', name: 'Brown Sugar Boba', price: 6000, kind: 'iced', color: '#D98A3D', shade: 'Caramel', strength: 1, ready: 5,
    note: 'Warm brown-sugar pearls under cold milk. Bring a big straw.',
    img: 'menu/boba', focus: '50% 50%', contains: ['Milk'], parts: ['Tapioca pearls', 'Brown sugar', 'Cold milk'],
  },
  {
    id: 'zobo', name: 'Zobo Cooler', price: 3900, kind: 'iced', color: '#B3202E', shade: 'Deep red', strength: 0, ready: 3,
    note: 'Hibiscus, ginger and clove over ice. Sharp in the good way.',
    img: 'menu/zobo', focus: '50% 50%', contains: [], parts: ['Hibiscus', 'Ginger', 'Clove', 'Ice'],
  },
  {
    id: 'shake', name: 'Cookie Shake', price: 6900, kind: 'blended', color: '#CDB79A', shade: 'Cream', strength: 1, ready: 6,
    note: 'Vanilla ice cream and dark cookies. Dessert with a straw.',
    img: 'drinks/cookie', cutout: true, contains: ['Milk', 'Gluten', 'Soya'], parts: ['Vanilla ice cream', 'Dark cookies', 'Chocolate'], bg: ['#ff8f86', '#cf2f35'],
  },
  {
    id: 'malt', name: 'Mocha Malt', price: 6600, kind: 'blended', color: '#B98559', shade: 'Golden brown', strength: 3, ready: 5,
    note: 'Coffee ice cream, malt and chocolate down the inside of the glass.',
    img: 'drinks/malt', cutout: true, contains: ['Milk', 'Gluten', 'Soya'], parts: ['Coffee ice cream', 'Malt', 'Chocolate'], bg: ['#c9e4f2', '#6fa9cc'],
  },
  {
    id: 'road', name: 'Road Latte', price: 5600, kind: 'iced', color: '#B9805C', shade: 'Light brown', strength: 3, ready: 3,
    note: 'Iced latte with caramel under the lid. Built for traffic.',
    img: 'drinks/road', cutout: true, contains: ['Milk'], parts: ['Two shots', 'Cold milk', 'Caramel', 'Ice'], bg: ['#f7d0c2', '#dd8a72'],
  },
  {
    id: 'croissant', name: 'Butter Croissant', price: 2500, kind: 'bite', color: '#E0A85C', shade: 'Golden', strength: 0, ready: 2,
    note: 'Baked at six every morning. Good for dunking, better for tearing.',
    img: 'menu/croissant', focus: '55% 60%', contains: ['Milk', 'Gluten', 'Egg'], parts: ['Butter', 'Flour', 'Patience'],
  },
]

export const NIGHT: Item = {
  id: 'night', name: 'The Night Shift', price: 7200, kind: 'hot', color: '#1A0B08', shade: 'Almost black', strength: 5, ready: 6,
  note: 'Four shots, dark chocolate and cinnamon. Only poured after 10pm.',
  img: 'menu/night', focus: '50% 70%', contains: ['Soya'], parts: ['Four shots', 'Dark chocolate', 'Cinnamon'],
}

export const ALL: Item[] = [...MENU, NIGHT]
const byId = new Map(ALL.map((d) => [d.id, d]))
export function item(id: string): Item {
  const found = byId.get(id)
  if (!found) throw new Error(`No menu item called "${id}"`)
  return found
}
export const isItem = (id: string) => byId.has(id)

/** The eight cups on the table, lightest first. Colours are sampled from the photograph; at is where each cup sits, in degrees clockwise from the top. */
export const SHADES = [
  { name: 'Mostly milk', like: 'Sunday lace', hex: '#E3DED6', at: 46, say: 'Almost all milk, with a hint of coffee.', drink: 'boba' },
  { name: 'Very milky', like: 'harmattan dust', hex: '#E2D2C0', at: 0, say: 'Soft, warm and easy. A good first coffee.', drink: 'latte' },
  { name: 'Milky', like: 'chin chin', hex: '#E1CCB2', at: 313, say: 'More milk than coffee, but you can taste both.', drink: 'cappuccino' },
  { name: 'Half and half', like: 'groundnut', hex: '#E2C4A2', at: 268, say: 'As much coffee as milk. Nobody argues with this one.', drink: 'swirl' },
  { name: 'More coffee', like: 'puff puff', hex: '#E6B478', at: 224, say: 'Coffee first, milk second.', drink: 'flat' },
  { name: 'Strong', like: 'akara', hex: '#BD6E32', at: 181, say: 'Mostly coffee, with a splash of milk to take the edge off.', drink: 'cortado' },
  { name: 'Very strong', like: 'kilishi', hex: '#803C1A', at: 136, say: 'Straight espresso. Small cup, big taste.', drink: 'espresso' },
  { name: 'Black', like: 'a night without NEPA', hex: '#0C0F0D', at: 89.5, say: 'Only coffee. No milk at all.', drink: 'black' },
] as const

// ------------------------------------------------------------------ options
/** Menu prices are for a regular, so what a card says is what one tap adds. */
export const SIZES = [
  { id: 's', name: 'Small', ml: 240, add: -600 },
  { id: 'm', name: 'Regular', ml: 350, add: 0 },
  { id: 'l', name: 'Large', ml: 475, add: 800 },
] as const
export const MILKS = [
  { id: 'whole', name: 'Whole milk', add: 0, tint: '#FBEEDC' },
  { id: 'oat', name: 'Oat milk', add: 600, tint: '#EFD9B8' },
  { id: 'coconut', name: 'Coconut milk', add: 500, tint: '#FFFDF8' },
  { id: 'none', name: 'No milk', add: 0, tint: '#3A1D0F' },
] as const
export const SHOTS = [
  { id: 1, name: 'One shot', add: 0 },
  { id: 2, name: 'Two shots', add: 500 },
  { id: 3, name: 'Three shots', add: 1000 },
  { id: 4, name: 'Four shots', add: 1500 },
] as const
export const ICES = [
  { id: 'none', name: 'No ice', add: 0, cubes: 0 },
  { id: 'some', name: 'Some ice', add: 0, cubes: 2 },
  { id: 'loads', name: 'Loads of ice', add: 0, cubes: 6 },
] as const
export const SWEETS = [
  { id: 'none', name: 'No sugar', add: 0 },
  { id: 'honey', name: 'Honey', add: 300 },
  { id: 'caramel', name: 'Caramel', add: 400 },
  { id: 'chocolate', name: 'Chocolate', add: 400 },
] as const

export type SizeId = (typeof SIZES)[number]['id']
export type MilkId = (typeof MILKS)[number]['id']
export type ShotId = (typeof SHOTS)[number]['id']
export type IceId = (typeof ICES)[number]['id']
export type SweetId = (typeof SWEETS)[number]['id']

export interface Build {
  size: SizeId
  milk: MilkId
  shots: ShotId
  ice: IceId
  sweet: SweetId
}
export const DEFAULT_BUILD: Build = { size: 'm', milk: 'whole', shots: 2, ice: 'some', sweet: 'none' }
/** What a build-your-own glass starts at, before the cords are pulled. */
export const BUILD_BASE = 3000
