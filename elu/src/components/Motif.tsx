import { useMemo } from 'react'
import '../styles/motif.css'

/** Cross-stitch charts, the way an embroiderer draws them: one mark, one stitch. */
const CHARTS = {
  tile: ['.......#.......', '......#o#......', '.....#o.o#.....', '....#o.#.o#....', '...#o.###.o#...', '..#o.##o##.o#..', '.#o.##.o.##.o#.', '#o.#oooOooo#.o#', '.#o.##.o.##.o#.', '..#o.##o##.o#..', '...#o.###.o#...', '....#o.#.o#....', '.....#o.o#.....', '......#o#......', '.......#.......'],
  kaftan: ['....##...##....', '..####o.o####..', '.#####o.o#####.', '######o.o######', '######ooo######', '###.##.o.##.###', '###.##.o.##.###', 'ooo.##.o.##.ooo', '....#######....', '....#######....', '....#######....', '....#######....', '....#######....', '....#######....', '....ooooooo....'],
  truck: ['...............', '...............', '##########.....', '##########.....', '###ooo####.###.', '###ooo####.#..#', '###ooo####.#..#', '##########.####', '##########.####', '##########.####', '##########.####', '.ooo......ooo..', '.o.o......o.o..', '.ooo......ooo..', '...............'],
  needle: ['............##.', '...........#.#.', '..........#.#..', '.........###...', '........##.....', '.......##......', '......##...oo..', '.....##...o..o.', '....##....o..o.', '...##......oo..', '..##......o....', '.##......o.....', '##......o......', 'o.oooooo.......', '.o.............'],
  scissors: ['...............', '##...........##', '###.........###', '.###.......###.', '..###.....###..', '...###...###...', '....###.###....', '.....##o##.....', '......ooo......', '.....oo.oo.....', '..ooooo.ooooo..', '.oo..oo.oo..oo.', '.o....o.o....o.', '.oo..oo.oo..oo.', '..oooo...oooo..'],
  home: ['.......#.......', '......###......', '.....#####.....', '....#######....', '...#########...', '..###########..', '.#############.', '##.#########.##', '...###ooo###...', '...##ooooo##...', '...##ooooo##...', '...###ooo###...', '...####o####...', '...#########...', '...............'],
} satisfies Record<string, string[]>
export type Chart = keyof typeof CHARTS

const MAX = Math.max(...Object.values(CHARTS).map((c) => c.join('').replaceAll('.', '').length))
const points = (c: Chart) => CHARTS[c].flatMap((row, y) => [...row].flatMap((ch, x) => (ch === '.' ? [] : [{ x, y, hot: ch !== '#' }])))

/** Unpicks one chart and stitches the next with the same thread. */
export function Motif({ chart, size = 150, className = '' }: { chart: Chart; size?: number | string; className?: string }) {
  const pts = useMemo(() => points(chart), [chart])
  return (
    <svg className={`motif ${className}`} viewBox="0 0 150 150" width={size} height={size} aria-hidden="true">
      {Array.from({ length: MAX }, (_, i) => {
        const p = pts[i % pts.length]!; const on = i < pts.length
        return <path key={i} d="M-3.100-3.100 3.100 3.100M3.100-3.100-3.100 3.100" className={p.hot ? 'hot' : undefined} style={{ transform: `translate(${p.x * 10 + 5}px, ${p.y * 10 + 5}px) scale(${on ? 1 : 0})`, transitionDelay: `${(p.y * 22 + p.x * 7)}ms` }} />
      })}
    </svg>
  )
}
