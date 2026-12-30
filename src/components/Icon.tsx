const P = {
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  close: 'M6 6l12 12M18 6 6 18',
  arrow: 'M4 12h15M13 6l6 6-6 6',
  up: 'M12 20V5M6 11l6-6 6 6',
  check: 'M4.5 12.5l5 5 10-11',
  pin: 'M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.800 12 21 12 21ZM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z',
  here: 'M12 3v3M12 18v3M3 12h3M18 12h3M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM16 16l4.500 4.500',
  save: 'M7 4h10a1 1 0 0 1 1 1v15l-6-4.500L6 20V5a1 1 0 0 1 1-1Z',
  sound: 'M4 10v4h3.500L12 18V6L7.500 10ZM15.500 9.500a3.500 3.500 0 0 1 0 5M18 7a7 7 0 0 1 0 10',
  mute: 'M4 10v4h3.500L12 18V6L7.500 10ZM16 10l5 5M21 10l-5 5',
  play: 'M8 5.500v13l10.500-6.500Z',
  pause: 'M8.500 6v12M15.500 6v12',
  clock: 'M12 20.500a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17ZM12 7.500V12l3 2',
  menu: 'M4 8.500h16M4 15.500h10',
  open: 'M7 7l10 10M17 8.500V17H8.500',
  moon: 'M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500Z',
  dots: 'M5.500 12h.01M12 12h.01M18.500 12h.01',
  drop: 'M12 3.500c3.500 4.500 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 2.500-6.500 6-11Z',
  bike: 'M6 18.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM18 18.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM6 15l4-7h5l3 7M8.500 11H16M13.500 5H16',
  bag: 'M6 8h12l1 12H5L6 8ZM9 10V7a3 3 0 0 1 6 0v3',
  chair: 'M7 4v9h10V4M7 13v7M17 13v7M7 17h10',
  repeat: 'M4 11a7 7 0 0 1 12-4.500L19 9M19 4v5h-5M20 13a7 7 0 0 1-12 4.500L5 15M5 20v-5h5',
} as const
export type IconName = keyof typeof P

export const Icon = ({ name, size = 20 }: { name: IconName; size?: number }) => (
  <svg className="icon" viewBox="0 0 24 24" style={{ width: size, height: size }} aria-hidden="true">
    <path d={P[name]} fill={name === 'play' ? 'currentColor' : undefined} />
  </svg>
)
