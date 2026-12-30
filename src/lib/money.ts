import { SHOP } from '../config'

const fmt = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 0 })
/** ₦6,800 */
export const naira = (n: number) => `${SHOP.currency}${fmt.format(Math.round(n))}`
