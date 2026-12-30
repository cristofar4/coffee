/** Everything a shop owner would want to change lives here. */
export const SHOP = {
  name: 'Bloop',
  city: 'Lagos',
  currency: '₦',
  /** Spend this much and delivery is free. It is also the "full" line on the navbar cup. */
  freeDeliveryAt: 15_000,
  /** Digits only, with country code, e.g. "2348012345678". When set, customers can send their order to it on WhatsApp. */
  whatsapp: '',
  /** 24-hour clock. */
  hours: { open: 7, close: 22 },
  /** The night menu runs past midnight. */
  night: { open: 22, close: 4 },
  email: 'hello@bloop.example',
} as const

export const MAKER = {
  name: 'Chris',
  url: 'https://portfolio1-five-gules-77.vercel.app/',
} as const
