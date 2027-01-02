import { CanvasTexture, CatmullRomCurve3, CylinderGeometry, DoubleSide, Euler, ExtrudeGeometry, Group, InstancedMesh, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, Object3D, PerspectiveCamera, PlaneGeometry, SRGBColorSpace, Scene, ShaderMaterial, Shape, TextureLoader, Vector2, Vector3, WebGLRenderer, Color, type Texture } from 'three'
import { badge, bar, patternSheet, sizeSheet, slip, type Mark } from './sheets'

/* ---------- one sheet of paper or cloth: it bends, catches the light, and blurs when it is far away ---------- */
const VERT = /* glsl */ `
uniform vec2 uSize; uniform float uCurl; uniform float uCurlY; uniform float uT; uniform float uWob; varying vec2 vP; varying vec3 vN; varying vec3 vV;
float h(vec2 p){ return uCurl*p.x*p.x + uCurlY*p.y*p.y + uWob*(sin(p.x*1.7+uT)*.5 + cos(p.y*1.4-uT*.8)*.5); }
void main(){ vec2 p = position.xy; vP = p; float e=.02; float z=h(p); vec3 n = normalize(vec3((h(p-vec2(e,0.))-h(p+vec2(e,0.)))/(2.*e),(h(p-vec2(0.,e))-h(p+vec2(0.,e)))/(2.*e),1.));
 vN = normalize(normalMatrix*n); vec4 mv = modelViewMatrix*vec4(p,z,1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`
const FRAG = /* glsl */ `
precision highp float; uniform sampler2D uMap; uniform float uHas; uniform vec3 uFront; uniform vec3 uBack; uniform vec2 uSize; uniform float uBlur; uniform float uFade; uniform float uShadow; uniform float uRad; uniform float uFlat; varying vec2 vP; varying vec3 vN; varying vec3 vV;
void main(){ float r=uRad; vec2 q = abs(vP)-uSize*.5+r; float d = length(max(q,0.))+min(max(q.x,q.y),0.)-r; float s = uShadow>.5 ? .42*min(1.,uRad/.09) : mix(.008,.13,uBlur); float a = 1.-smoothstep(-s,s*(uShadow>.5?0.:1.),d); if(a*uFade<.004) discard;
 if(uShadow>.5){ gl_FragColor = vec4(.04,.06,.17,a*.34*uFade*(1.-uBlur*.6)); return; }
 vec3 n = normalize(vN); bool f = gl_FrontFacing; if(!f) n=-n; vec3 c = f?uFront:uBack; if(f && uHas>.5){ vec2 uv = vP/uSize+.5; c = texture2D(uMap, uv, uBlur*5.5).rgb; }
 vec3 L = normalize(vec3(-.35,.75,.62)); float k = dot(n,L); float sh = .60+.50*clamp(k,0.,1.); float sp = pow(max(dot(reflect(-L,n),vV),0.),16.)*.16;
 c = uFlat>.5 ? c : c*sh+sp; gl_FragColor = vec4(mix(c,vec3(.86,.89,.95),uBlur*.22), a*uFade); gl_FragColor = linearToOutputTexel(gl_FragColor); }`

const PAL = { orange: '#f2853a', indigo: '#2a3bc4', sky: '#8fc0f2', ink: '#11162e', white: '#ffffff' }
interface Spec { pic?: string; draw?: () => HTMLCanvasElement; w?: number; h?: number; under?: string; back?: string; side?: number; word?: [string, Mark, string, string]; badge?: [Parameters<typeof badge>[0], string, string, number, number, boolean?, string?] }
const CARD = 1066 / 820
const SPECS: Spec[] = [
  { pic: 'prop/mk-draw', h: 1107 / 820, side: -0.5, under: PAL.sky },
  { draw: () => patternSheet('front'), side: 0.55, under: PAL.orange, badge: ['cut', PAL.white, PAL.ink, -1.15, 1.45, false, PAL.orange] },
  { pic: 'prop/mk-cut', h: 686 / 820, side: -0.15, word: ['CUT', 'plus', PAL.orange, '#1d1206'] },
  { draw: sizeSheet, side: 0.7, under: PAL.indigo },
  { draw: () => patternSheet('sleeve'), side: -0.75, badge: ['ne', PAL.sky, PAL.ink, 1.1, -1.2, true] },
  { pic: 'prop/mk-dye', h: 765 / 820, side: 0.1, word: ['DYE', 'plus', PAL.indigo, '#ffffff'] },
  { pic: 'prop/squares', h: 1068 / 1600, w: 1.15, side: 0.8, badge: ['drop', PAL.white, PAL.indigo, -1.3, 0.9, false, PAL.indigo] },
  { pic: 'prop/mk-wind', h: 1025 / 820, side: -0.7, under: PAL.orange },
  { pic: 'prop/mk-thread', h: 610 / 820, side: 0.05, word: ['SEW', 'ne', PAL.sky, '#0c1026'] },
  { pic: 'card/night', h: 800 / 640, w: 0.86, side: 0.75, badge: ['needle', PAL.white, PAL.ink, 1.05, 1.3, false, PAL.sky] },
  { draw: slip, side: -0.72, under: PAL.indigo },
  { pic: 'card/harbour', h: 800 / 640, w: 0.95, side: 0.1, word: ['WEAR', 'check', PAL.orange, '#1d1206'] },
  { pic: 'card/clay-dress', h: 800 / 640, w: 0.86, side: -0.8, badge: ['plus', PAL.indigo, PAL.white, 1.1, -1.1] },
  { pic: 'card/royal', h: 800 / 640, w: 0.86, side: 0.7, under: PAL.orange },
]
const N = SPECS.length
/** the scroll positions at which each word is right in front of you */
export const STOPS = [2, 5, 8, 11].map((i) => 0.79 + i / N)

/* the road: far away top right, round the left side, then up the diagonal past your face */
const ROAD = [[5.6, 1.3, -15], [1.6, 1.3, -12.5], [-3.5, 0.65, -9.5], [-7.0, -0.9, -7], [-7.2, -2.9, -4.6], [-4.4, -4.15, -2], [-0.8, -2.75, 0.4], [2.5, -0.15, 2.0], [5.9, 2.55, 3.2], [10.2, 5.9, 4.2]]
const ROAD_TALL = [[5.0, 1.9, -15], [1.2, 2.9, -12.5], [-4.2, 2.6, -9.5], [-6.6, 0.6, -7], [-6.3, -1.9, -4.6], [-3.9, -3.0, -2], [-0.6, -1.9, 0.4], [2.3, 0.3, 2.0], [5.4, 3.0, 3.2], [9.6, 6.6, 4.2]]
const curve = (pts: number[][]) => { const c = new CatmullRomCurve3(pts.map(([x, y, z]) => new Vector3(x, y, z)), false, 'centripetal'); c.arcLengthDivisions = 400; return c }
const KEYS = { //  u:    0     .1    .25   .38   .5    .62   .78   1
  at: [0, 0.1, 0.25, 0.38, 0.5, 0.62, 0.78, 1], roll: [-0.5, -0.3, 0.12, 0.3, 0.2, 0.36, 0.63, 0.64], yaw: [0.9, 0.7, 0.5, 0.6, 0.35, 0.1, -0.12, -0.16], pitch: [-0.9, -0.75, -0.7, -0.35, -0.6, -0.55, -0.24, -0.16],
  curl: [0.2, 0.18, 0.15, 0.12, 0.14, 0.1, 0.03, 0.02], blur: [1, 0.95, 0.75, 0.5, 0.26, 0.06, 0, 0], size: [0.9, 0.95, 1, 1, 1.02, 1.1, 1.22, 1.3],
}
type Key = Exclude<keyof typeof KEYS, 'at'>
const key = (k: Key, u: number) => { const t = KEYS.at; let i = 0; while (i < t.length - 2 && u > t[i + 1]!) i++; const f = Math.max(0, Math.min(1, (u - t[i]!) / (t[i + 1]! - t[i]!))); const e = f * f * (3 - 2 * f); return KEYS[k][i]! + (KEYS[k][i + 1]! - KEYS[k][i]!) * e }

type Mat = ShaderMaterial | MeshBasicMaterial
interface Sheet { g: Group; mats: ShaderMaterial[]; bits: { o: Object3D; mats: Mat[] }[]; side: number; seed: number }
export class Papers {
  private r: WebGLRenderer; private scene = new Scene(); private cam = new PerspectiveCamera(36, 1, 0.1, 80); private road = curve(ROAD); private wide = curve(ROAD); private high = curve(ROAD_TALL); private sheets: Sheet[] = []; private raf = 0; private goal = STOPS[0]! - 0.1; private at = STOPS[0]! - 0.1; private t = 0; private last = 0; private ptr = new Vector2(); private look = new Vector2(); private tall = false; private dots!: InstancedMesh; private dead = false
  constructor(private cv: HTMLCanvasElement) {
    this.r = new WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); this.r.outputColorSpace = SRGBColorSpace; this.r.setClearColor(0, 0)
  }
  async build() {
    await Promise.all([document.fonts.load("760 100px 'Anybody Variable'"), document.fonts.load("480 40px 'Anybody Variable'")]).catch(() => undefined)
    const tl = new TextureLoader(); const aniso = Math.min(8, this.r.capabilities.getMaxAnisotropy())
    const tune = (t: Texture) => { t.colorSpace = SRGBColorSpace; t.anisotropy = aniso; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = true; return t }
    const pics = await Promise.all(SPECS.map(async (s) => tune(s.draw ? new CanvasTexture(s.draw()) : await tl.loadAsync(`./img/${s.pic}.webp`))))
    if (this.dead) return
    SPECS.forEach((s, i) => {
      const g = new Group(); const w = 2.5 * (s.w ?? 1); const h = w * (s.h ?? CARD); const geo = new PlaneGeometry(w + 0.9, h + 0.9, 22, 22); const mats: ShaderMaterial[] = []
      const sheet = (o: { map?: Texture; front?: string; shadow?: boolean }, x: number, y: number, rot: number, order: number) => {
        const m = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: DoubleSide, transparent: true, depthTest: false, depthWrite: false, uniforms: { uMap: { value: o.map ?? null }, uHas: { value: o.map ? 1 : 0 }, uFront: { value: new Color(o.front ?? '#ffffff') }, uBack: { value: new Color(s.back ?? s.under ?? PAL.indigo) }, uSize: { value: new Vector2(w, h) }, uCurl: { value: 0 }, uCurlY: { value: 0 }, uT: { value: 0 }, uWob: { value: 0 }, uBlur: { value: 0 }, uFade: { value: 1 }, uShadow: { value: o.shadow ? 1 : 0 }, uRad: { value: 0.09 }, uFlat: { value: 0 } } })
        const me = new Mesh(geo, m); me.position.set(x, y, 0); me.rotation.z = rot; me.userData.o = order; mats.push(m); g.add(me)
      }
      sheet({ shadow: true }, 0.16, -0.22, 0, 0); if (s.under) sheet({ front: s.under }, 0.14, -0.13, -0.035, 1); sheet({ map: pics[i]! }, 0, 0, 0, 2)
      const bits: Sheet['bits'] = []
      if (s.word) bits.push(this.word(...s.word, tune))
      if (s.badge) { const b = this.disc(s.badge, tune); b.o.position.set(s.badge[3] * (s.w ?? 1), s.badge[4], 0.25); bits.push(b) }
      bits.forEach((b) => g.add(b.o)); g.rotation.order = 'ZYX'; this.scene.add(g); this.sheets.push({ g, mats, bits, side: s.side ?? 0, seed: i * 1.7 })
    })
    this.dots = new InstancedMesh(new PlaneGeometry(0.07, 0.07), new MeshBasicMaterial({ color: '#11162e', transparent: true, depthTest: false, depthWrite: false }), 40); this.dots.frustumCulled = false; this.scene.add(this.dots)
    this.size()
  }
  private word(text: string, m: Mark, bg: string, fg: string, tune: (t: Texture) => Texture) {
    const { cv, ratio } = bar(text, m, bg, fg); const H = 1.02; const W = H * ratio; const r = H * 0.238; const s = new Shape(); const x = -W / 2; const y = -H / 2
    s.moveTo(x + r, y); s.lineTo(x + W - r, y); s.absarc(x + W - r, y + r, r, -Math.PI / 2, 0, false); s.lineTo(x + W, y + H - r); s.absarc(x + W - r, y + H - r, r, 0, Math.PI / 2, false); s.lineTo(x + r, y + H); s.absarc(x + r, y + H - r, r, Math.PI / 2, Math.PI, false); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false)
    const o = new Group(); const body = new MeshBasicMaterial({ color: '#0c1026', transparent: true, depthTest: false, depthWrite: false })
    const flat = (map: Texture | null, shadow: boolean) => new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: false, depthWrite: false, uniforms: { uMap: { value: map }, uHas: { value: map ? 1 : 0 }, uFront: { value: new Color(bg) }, uBack: { value: new Color(bg) }, uSize: { value: new Vector2(W, H) }, uCurl: { value: 0 }, uCurlY: { value: 0 }, uT: { value: 0 }, uWob: { value: 0 }, uBlur: { value: 0 }, uFade: { value: 1 }, uShadow: { value: shadow ? 1 : 0 }, uRad: { value: r }, uFlat: { value: 1 } } })
    const shade = flat(null, true); const face = flat(tune(new CanvasTexture(cv)), false); const wide = new PlaneGeometry(W + 0.6, H + 0.6)
    const sh = new Mesh(wide, shade); sh.position.set(0.14, -0.26, -0.3); sh.userData.o = 3
    const b = new Mesh(new ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: false, curveSegments: 10 }), body); b.position.set(0.02, -0.085, 0); b.userData.o = 4; const f = new Mesh(wide, face); f.position.z = 0.245; f.userData.o = 5
    o.add(sh, b, f); o.position.set(0.1, -0.1, 0.34); return { o, mats: [shade, body, face] }
  }
  private disc([kind, bg, fg, , , square, low]: NonNullable<Spec['badge']>, tune: (t: Texture) => Texture) {
    const o = new Group(); const R = 0.42; const mats: MeshBasicMaterial[] = []; const mat = (p: ConstructorParameters<typeof MeshBasicMaterial>[0]) => { const m = new MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, ...p }); mats.push(m); return m }
    if (!square) { const a = new Mesh(new CylinderGeometry(R, R, 0.16, 40), mat({ color: low ?? '#0c1026' })); a.rotation.x = Math.PI / 2; a.position.set(0.03, -0.05, 0); a.userData.o = 6; o.add(a); const c = new Mesh(new CylinderGeometry(R, R, 0.1, 40), mat({ color: '#0c1026' })); c.rotation.x = Math.PI / 2; c.position.z = 0.16; c.userData.o = 7; o.add(c) }
    else { const a = new Mesh(new PlaneGeometry(R * 2, R * 2), mat({ map: tune(new CanvasTexture(badge('plus', '#0c1026', '#0c1026', true))) })); a.position.set(0.05, -0.09, 0); a.userData.o = 6; o.add(a) }
    const f = new Mesh(new PlaneGeometry(R * 2, R * 2), mat({ map: tune(new CanvasTexture(badge(kind, bg, fg, square))) })); f.position.z = 0.22; f.userData.o = 8; o.add(f); return { o, mats }
  }
  size() {
    const b = this.cv.getBoundingClientRect(); if (b.width < 2) return; const a = b.width / b.height; this.tall = a < 0.95; this.road = this.tall ? this.high : this.wide
    this.r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); this.r.setSize(b.width, b.height, false); this.cam.aspect = a; this.cam.fov = this.tall ? 40 : a < 1.45 ? 41 : 36; this.cam.updateProjectionMatrix(); this.draw()
  }
  /** p: 0 first word in front, 3 last word in front */
  progress(p: number) { const i = Math.max(0, Math.min(3, p)); this.goal = STOPS[0]! + i * (3 / N) + Math.min(0, p) * 0.1 + Math.max(0, p - 3) * 0.1 }
  point(x: number, y: number) { this.ptr.set(x, y) }
  jump() { this.at = this.goal }
  private v = new Vector3(); private tan = new Vector3(); private e = new Euler(); private dum = new Object3D()
  draw() {
    if (!this.sheets.length) return
    const tall = this.tall; this.look.lerp(this.ptr, 0.06); this.cam.position.set(this.look.x * 0.5, this.look.y * 0.35 + (tall ? 0.6 : 0), tall ? 16.5 : 12); this.cam.lookAt(this.look.x * 0.12, tall ? 0.6 : 0, 0)
    const sx = tall ? 0.52 : 1; const sy = tall ? 1.06 : 1
    this.sheets.forEach((s, i) => {
      const u = (((this.at - i / N) % 1) + 1) % 1; this.road.getPointAt(u, this.v); this.road.getTangentAt(u, this.tan); const roll = key('roll', u); const wob = Math.sin(this.t * 0.6 + s.seed)
      const off = s.side * (0.95 + u * 0.35); s.g.position.set((this.v.x - Math.sin(roll) * off) * sx, (this.v.y + Math.cos(roll) * off) * sy + wob * 0.05, this.v.z)
      this.e.set(key('pitch', u) + wob * 0.03, key('yaw', u) + Math.cos(this.t * 0.5 + s.seed) * 0.03, roll + (tall ? 0.12 : 0) + Math.sin(s.seed * 3) * 0.05, 'ZYX'); s.g.rotation.copy(this.e); s.g.scale.setScalar(key('size', u) * (tall ? 0.92 : 1))
      const blur = key('blur', u); const fade = Math.min(1, u * 14) * Math.min(1, (1 - u) * 16); const curl = key('curl', u)
      for (const m of s.mats) { const q = m.uniforms; q.uCurl!.value = curl * (i % 2 ? 1 : -0.8); q.uCurlY!.value = curl * 0.5 * (i % 3 ? -1 : 1); q.uWob!.value = 0.05 + curl * 0.35; q.uT!.value = this.t * 1.3 + s.seed; q.uBlur!.value = blur; q.uFade!.value = fade }
      for (const b of s.bits) for (const m of b.mats) if (m instanceof ShaderMaterial) { m.uniforms.uFade!.value = fade; m.uniforms.uBlur!.value = blur * 0.8 } else m.opacity = fade * Math.max(0, 1 - blur * 1.15)
      // painter's order: nearer sheets on top, and every word or badge above the sheet that follows it
      const base = Math.round(u * 1000) * 12; s.g.traverse((o) => { const k = o.userData.o as number | undefined; if (k !== undefined) o.renderOrder = base + k + (k > 2 ? 1120 : 0) })
    })
    // a dotted chalk line on the sheets, ending in an arrowhead just before the word in front
    let k = 0; const put = (x: number, y: number, z: number, rot: number, w: number) => { this.dum.position.set(x * sx, y * sy, z); this.dum.rotation.z = rot; this.dum.scale.set(w, 1, 1); this.dum.updateMatrix(); this.dots.setMatrixAt(k++, this.dum.matrix) }
    for (let j = 0; j < 30; j++) { const u = 0.55 + j * 0.0046; this.road.getPointAt(u, this.v); const roll = key('roll', u); put(this.v.x + Math.sin(roll) * 1.5, this.v.y - Math.cos(roll) * 1.5, this.v.z + 0.3, roll, 1); if (j === 29) for (const d of [2.45, -2.45]) put(this.v.x + Math.sin(roll) * 1.5 + Math.cos(roll + d) * 0.16, this.v.y - Math.cos(roll) * 1.5 + Math.sin(roll + d) * 0.16, this.v.z + 0.3, roll + d, 4.6) }
    this.dots.count = k; this.dots.instanceMatrix.needsUpdate = true; this.dots.renderOrder = 700 * 12 + 9; this.r.render(this.scene, this.cam)
  }
  dark(t: number) { (this.dots?.material as MeshBasicMaterial | undefined)?.color.set(t > 0.5 ? '#eef2fd' : '#11162e') }
  start() { if (this.raf) return; this.last = performance.now(); const f = (n: number) => { this.raf = requestAnimationFrame(f); const dt = Math.min(0.05, (n - this.last) / 1000); this.last = n; this.t += dt; this.at += (this.goal - this.at) * (1 - Math.exp(-dt * 7)); this.draw() }; this.raf = requestAnimationFrame(f) }
  stop() { cancelAnimationFrame(this.raf); this.raf = 0 }
  dispose() { this.dead = true; this.stop(); this.scene.traverse((o) => { const m = o as Mesh; m.geometry?.dispose(); const mm = m.material as MeshBasicMaterial | MeshBasicMaterial[] | undefined; for (const x of Array.isArray(mm) ? mm : mm ? [mm] : []) { (x as MeshBasicMaterial).map?.dispose(); x.dispose() } }); this.r.dispose() }
}
