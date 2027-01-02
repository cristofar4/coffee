const whole = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 0 }) /* made once: making one is slow */
/** ₦68,000 */
export const naira = (n: number) => `₦${whole.format(Math.round(n))}`
/** ₦68k, for tight places */
export const nairaShort = (n: number) => (n >= 1000 ? `₦${(n / 1000).toLocaleString('en-NG', { maximumFractionDigits: n % 1000 ? 1 : 0 })}k` : naira(n))
