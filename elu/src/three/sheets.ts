/** Paper things drawn in code: the pattern, the measuring sheet, the order slip, the label bars and the badges. */
const F = "'Anybody Variable', 'Arial Narrow', sans-serif"
type Stretch = 'ultra-condensed' | 'condensed' | 'normal' | 'expanded' | 'extra-expanded'
const face = (c: CanvasRenderingContext2D, px: number, weight = 500, stretch: Stretch = 'normal') => { c.font = `${weight} ${px}px ${F}`; if ('fontStretch' in c) c.fontStretch = stretch }
function paper(w: number, h: number, bg = '#ffffff') { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d')!; c.fillStyle = bg; c.fillRect(0, 0, w, h); return [cv, c] as const }
const INK = '#11162e'; const BLUE = '#2a3bc4'; const ORANGE = '#f2853a'

export function patternSheet(part: 'front' | 'sleeve') {
  const [cv, c] = paper(820, 1066, '#fbfaf6')
  c.strokeStyle = 'rgba(42,59,196,.16)'; c.lineWidth = 1.5; for (let x = 41; x < 820; x += 41) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 1066); c.stroke() } for (let y = 41; y < 1066; y += 41) { c.beginPath(); c.moveTo(0, y); c.lineTo(820, y); c.stroke() }
  const shape = (o: number) => {
    c.beginPath()
    if (part === 'front') { c.moveTo(290 + o * 0.4, 150 + o); c.quadraticCurveTo(410, 300 + o, 530 - o * 0.4, 150 + o); c.lineTo(690 - o, 212 + o); c.quadraticCurveTo(628 - o, 330, 672 - o, 430); c.lineTo(716 - o, 960 - o); c.quadraticCurveTo(410, 1000 - o, 104 + o, 960 - o); c.lineTo(148 + o, 430); c.quadraticCurveTo(192 + o, 330, 130 + o, 212 + o); c.closePath() }
    else { c.moveTo(150 + o, 330 + o * 0.6); c.bezierCurveTo(250, 330, 300, 120 + o, 410, 120 + o); c.bezierCurveTo(520, 120 + o, 570, 330, 670 - o, 330 + o * 0.6); c.lineTo(590 - o, 950 - o); c.lineTo(230 + o, 950 - o); c.closePath() }
  }
  shape(0); c.fillStyle = 'rgba(143,182,232,.28)'; c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke()
  shape(24); c.setLineDash([16, 11]); c.strokeStyle = ORANGE; c.lineWidth = 4; c.stroke(); c.setLineDash([])
  c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(410, 500); c.lineTo(410, 830); c.moveTo(396, 524); c.lineTo(410, 498); c.lineTo(424, 524); c.moveTo(396, 806); c.lineTo(410, 832); c.lineTo(424, 806); c.stroke()
  c.fillStyle = INK; face(c, 46, 700, 'expanded'); c.fillText(part === 'front' ? 'Front' : 'Sleeve', 450, 600); face(c, 30, 480); c.fillText(part === 'front' ? 'Harbour kaftan' : 'Harbour kaftan', 450, 645); c.fillText(part === 'front' ? 'Cut 1 on the fold' : 'Cut 2, mirrored', 450, 685)
  return cv
}
export function sizeSheet() {
  const [cv, c] = paper(820, 1066, '#ffffff'); c.fillStyle = BLUE; c.fillRect(0, 0, 820, 128); c.fillStyle = '#fff'; face(c, 56, 720, 'expanded'); c.fillText('Measure twice', 50, 84)
  const rows = [['', 'S', 'M', 'L', 'XL', 'XXL'], ['Chest', '96', '102', '110', '118', '128'], ['Shoulder', '43', '45', '47', '49', '52'], ['Sleeve', '60', '62', '63', '65', '66'], ['Waist', '78', '84', '92', '100', '110'], ['Hip', '96', '102', '110', '118', '128'], ['Length', '100', '103', '106', '109', '112']]
  rows.forEach((r, j) => { const y = 214 + j * 102; r.forEach((t, i) => { c.fillStyle = j === 0 ? BLUE : i ? INK : '#525d75'; face(c, i ? 38 : 34, j === 0 ? 760 : i ? 620 : 500, j === 0 ? (['normal', 'ultra-condensed', 'condensed', 'normal', 'expanded', 'extra-expanded'] as Stretch[])[i] : 'normal'); c.textAlign = i ? 'center' : 'left'; c.fillText(t, i ? 290 + (i - 1) * 112 : 50, y) }); c.strokeStyle = '#c3ccd8'; c.lineWidth = 2; c.beginPath(); c.moveTo(50, y + 34); c.lineTo(770, y + 34); c.stroke() })
  c.textAlign = 'left'; c.fillStyle = '#525d75'; face(c, 30, 480); c.fillText('All in centimetres, on the body', 50, 980)
  c.fillStyle = ORANGE; for (let i = 0; i < 26; i++) { c.fillRect(50 + i * 28, 1018, 3, i % 5 ? 20 : 34) }
  return cv
}
export function slip() {
  const [cv, c] = paper(820, 1066, '#fdf3e7'); c.fillStyle = INK; face(c, 60, 740, 'expanded'); c.fillText('Order slip', 54, 112); face(c, 34, 480); c.fillStyle = '#6b5a48'; c.fillText('Goes to the cutting table', 54, 162)
  const L = [['Piece', 'Harbour kaftan'], ['Cloth', 'Brushed cotton, 180g'], ['Size', 'L'], ['Ready in', '3 days'], ['To', 'Surulere, Lagos']]
  L.forEach(([a, b], i) => { const y = 270 + i * 124; c.fillStyle = '#6b5a48'; face(c, 30, 480); c.fillText(a!, 54, y); c.fillStyle = INK; face(c, 46, 620); c.fillText(b!, 54, y + 52); c.setLineDash([14, 9]); c.strokeStyle = ORANGE; c.lineWidth = 3; c.beginPath(); c.moveTo(54, y + 78); c.lineTo(766, y + 78); c.stroke(); c.setLineDash([]) })
  c.fillStyle = BLUE; c.beginPath(); c.arc(660, 950, 66, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 11; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(630, 952); c.lineTo(652, 975); c.lineTo(692, 926); c.stroke()
  return cv
}
export type Mark = 'plus' | 'ne' | 'none' | 'check'
function mark(c: CanvasRenderingContext2D, m: Mark, x: number, y: number, r: number, lw: number) {
  c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath()
  if (m === 'plus') { c.moveTo(x - r, y); c.lineTo(x + r, y); c.moveTo(x, y - r); c.lineTo(x, y + r) }
  if (m === 'ne') { c.moveTo(x - r * 0.8, y + r * 0.8); c.lineTo(x + r * 0.8, y - r * 0.8); c.moveTo(x - r * 0.5, y - r * 0.85); c.lineTo(x + r * 0.85, y - r * 0.85); c.lineTo(x + r * 0.85, y + r * 0.5) }
  if (m === 'check') { c.moveTo(x - r * 0.8, y + r * 0.1); c.lineTo(x - r * 0.2, y + r * 0.7); c.lineTo(x + r * 0.9, y - r * 0.7) }
  c.stroke()
}
/** a word on a thick bar: returns the face picture and its width for a height of 1 */
export function bar(word: string, m: Mark, bg: string, fg: string) {
  const H = 260; const probe = document.createElement('canvas').getContext('2d')!; face(probe, 190, 760, 'expanded'); const tw = probe.measureText(word).width; const W = Math.round(tw + (m === 'none' ? 150 : 330))
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d')!
  c.fillStyle = '#0c1026'; c.beginPath(); c.roundRect(0, 0, W, H, 62); c.fill(); c.fillStyle = bg; c.beginPath(); c.roundRect(9, 9, W - 18, H - 18, 54); c.fill()
  c.fillStyle = fg; face(c, 190, 760, 'expanded'); c.textBaseline = 'alphabetic'; c.fillText(word, 74, 197); c.strokeStyle = fg; mark(c, m, 74 + tw + 118, 131, 52, 26)
  return { cv, ratio: W / H }
}
export function badge(kind: 'cut' | 'drop' | 'needle' | 'plus' | 'ne', bg: string, fg: string, square = false) {
  const S = 256; const cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d')!; c.fillStyle = '#0c1026'; c.beginPath(); if (square) c.roundRect(0, 0, S, S, 74); else c.arc(128, 128, 128, 0, 7); c.fill(); c.fillStyle = bg; c.beginPath(); if (square) c.roundRect(9, 9, S - 18, S - 18, 66); else c.arc(128, 128, 119, 0, 7); c.fill()
  c.strokeStyle = fg; c.fillStyle = fg; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 15
  if (kind === 'plus' || kind === 'ne') mark(c, kind, 128, 128, kind === 'plus' ? 58 : 52, 22)
  if (kind === 'drop') { c.beginPath(); c.moveTo(128, 48); c.bezierCurveTo(168, 98, 188, 126, 188, 152); c.arc(128, 152, 60, 0, Math.PI); c.bezierCurveTo(68, 126, 88, 98, 128, 48); c.fill() }
  if (kind === 'cut') { c.beginPath(); c.arc(82, 88, 24, 0, 7); c.stroke(); c.beginPath(); c.arc(82, 168, 24, 0, 7); c.stroke(); c.beginPath(); c.moveTo(102, 102); c.lineTo(198, 176); c.moveTo(102, 154); c.lineTo(198, 80); c.stroke() }
  if (kind === 'needle') { c.beginPath(); c.moveTo(64, 196); c.lineTo(180, 78); c.stroke(); c.lineWidth = 9; c.beginPath(); c.ellipse(188, 70, 24, 11, -Math.PI / 4, 0, 7); c.stroke(); c.beginPath(); c.moveTo(196, 62); c.bezierCurveTo(236, 120, 150, 130, 180, 180); c.stroke() }
  return cv
}
