import type { SVGProps } from 'react'

const P: Record<string, string> = {
  ne: 'M7 17 17 7M8.5 7H17v8.5',
  right: 'M4 12h16M14 6l6 6-6 6',
  left: 'M20 12H4M10 6l-6 6 6 6',
  down: 'M12 4v16M6 14l6 6 6-6',
  chev: 'M6 9.5l6 6 6-6',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  x: 'M6 6l12 12M18 6 6 18',
  check: 'M5 12.5 10 17.5 19.5 7',
  search: 'M11 4.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM16 16l4.5 4.5',
  bag: 'M5.5 8.5h13l1 11.5h-15l1-11.5ZM8.8 8.5V7a3.2 3.2 0 0 1 6.4 0v1.5',
  sliders: 'M4 7h9M19 7h1M4 17h1M11 17h9M13 4.8v4.4M19 4.8v4.4M5 14.8v4.4M11 14.8v4.4M13 7h6M5 17h6',
  lines: 'M5 7h14M5 12h14M5 17h14',
  bars: 'M6 19v-7M12 19V5M18 19v-10',
  turn: 'M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.6L4 15.5M4 20v-4.5h4.5',
  alignleft: 'M4 6h16M4 12h9M4 18h13',
  aligncenter: 'M4 6h16M7.5 12h9M5.5 18h13',
  alignright: 'M4 6h16M11 12h9M7 18h13',
  drop: 'M12 3.5c3.6 4.3 5.8 7.3 5.8 10.2A5.8 5.8 0 0 1 12 19.5a5.8 5.8 0 0 1-5.8-5.8c0-2.9 2.2-5.9 5.8-10.2Z',
  cut: 'M7.5 9.5a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6ZM7.5 20.1a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6ZM9.8 8.4 20 17.5M9.8 15.6 20 6.5',
  needle: 'M4.5 19.5 17 7M17 7c1-2.4 3-3.4 3.2-3.2.2.2-.8 2.2-3.2 3.2ZM4.5 19.5c5 1.5 8-2 11.5-1.5',
  pin: 'M12 21s6.5-6 6.5-11A6.5 6.5 0 0 0 5.5 10c0 5 6.5 11 6.5 11ZM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  truck: 'M3 6.5h11v10H3zM14 10h4l3 3.2v3.3h-7zM7 19a1.8 1.8 0 1 0 0-3.6A1.8 1.8 0 0 0 7 19ZM17.5 19a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6Z',
}
export type IconName = keyof typeof P | 'nav' | 'grid' | 'person'
export function Icon({ name, size = 20, w = 1.9, ...rest }: { name: IconName; size?: number; w?: number } & Omit<SVGProps<SVGSVGElement>, 'name'>) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true, focusable: false, ...rest } as const
  if (name === 'nav') return <svg {...common} fill="currentColor"><path d="M20.6 3.2 3.9 9.9c-.9.4-.9 1.7.1 2l6.3 1.8c.4.1.7.4.8.8l1.8 6.3c.3 1 1.6 1 2 .1l6.7-16.7c.3-.7-.3-1.3-1-1Z" /></svg>
  if (name === 'grid') return <svg {...common} fill="currentColor"><rect x="4" y="4" width="7" height="7" rx="2.2" /><rect x="13" y="4" width="7" height="7" rx="2.2" /><rect x="4" y="13" width="7" height="7" rx="2.2" /><rect x="13" y="13" width="7" height="7" rx="2.2" /></svg>
  if (name === 'person') return <svg {...common} fill="currentColor"><circle cx="12" cy="8" r="4" /><path d="M4.5 20.5c.6-4.2 3.5-6.5 7.500-6.500s6.900 2.300 7.500 6.500Z" /></svg>
  return <svg {...common} fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round"><path d={P[name]} /></svg>
}
