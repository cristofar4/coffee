/** ₦68,000 */
export const naira = (n: number) => `₦${Math.round(n).toLocaleString('en-NG')}`
/** ₦68k, for tight places */
export const nairaShort = (n: number) => (n >= 1000 ? `₦${(n / 1000).toLocaleString('en-NG', { maximumFractionDigits: n % 1000 ? 1 : 0 })}k` : naira(n))
