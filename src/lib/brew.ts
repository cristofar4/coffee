/**
 * A photograph of an iced coffee that can be stirred. Two photos of the same shape of glass (swirled and milky) are blended
 * and graded for whatever was ordered, and only the liquid inside them moves.
 */
import { img } from './img'
import { rgb } from './motion'

/** The picture's own measurements, as shares of its width and height. */
export const GLASS = { ratio: '422 / 890', rimY: 0.0135, rimX: 0.486, rimRy: 0.0084, top: 0.1427, floor: 0.835 }
const DRIP = 503 / 1350
/** On a polished floor the canvas is this much taller than the glass, to hold its reflection. */
export const FLOOR = 1.16

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
const FRAG = `
precision highp float;
uniform vec2 uR;
uniform float uT,uFlow,uStir,uAmt,uDark,uLevel,uTilt,uWave,uRun,uTall,uLift;
uniform vec3 uMilk,uSweet;
uniform sampler2D uA,uB,uM,uD;
const float TOP=${GLASS.top}, BOT=${GLASS.floor};
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}
float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){
  vec2 uv=gl_FragCoord.xy/uR; uv.y=(1.-uv.y)*uTall;
  // under the foot, which is at .992 in the photograph: the same glass upside down in the floor, further away the higher it is lifted
  float lit=1., deep=uv.y-.992;
  if(uTall>1.&&deep>0.){
    if(deep<2.*uLift){gl_FragColor=vec4(0.);return;}
    lit=.52*smoothstep(.15,0.,deep-uLift); uv.y=.992+2.*uLift-deep;
  }
  float Y=uv.y*890.+60., X=uv.x*422.+530., t=clamp((Y-72.)/728.,0.,1.);
  float U=(X-(741.-2.*t))/(205.-49.*t);

  // the surface tips and ripples; a glass that is still filling holds the same photo, squeezed lower
  float line=mix(BOT,TOP,uLevel)+uTilt*U+uWave*sin(U*3.4+uT*7.)*.011;
  float y=uv.y<line?uv.y/max(line,.001)*TOP:TOP+(uv.y-line)*(BOT-TOP)/max(BOT-line,.02);
  y=uv.y>=BOT?uv.y:min(y,BOT);
  // the glass tapers, so whatever is borrowed from another height is squeezed to the width here
  float ts=clamp((y*890.-12.)/728.,0.,1.);
  vec2 q=vec2(uv.y<BOT?((741.-2.*ts)+U*(205.-49.*ts)-530.)/422.:uv.x,y);
  vec3 m=texture2D(uM,q).rgb;
  float depth=clamp((y-TOP)/(BOT-TOP),0.,1.);
  float room=m.r*smoothstep(0.,.07,depth)*smoothstep(1.,.93,depth)*smoothstep(1.,.72,abs(U));

  // drag the liquid about, never the glass
  vec2 f=vec2(uv.x*2.1,uv.y*4.2);
  vec2 w=vec2(fbm(f+vec2(0.,uFlow*.22)),fbm(f+vec2(5.2,1.3)-uFlow*.17));
  vec2 d=vec2(fbm(f*1.25+w*2.1+vec2(1.7,9.2)+uFlow*.13),fbm(f*1.25+w*2.1+vec2(8.3,2.8)-uFlow*.11))-.47;
  vec2 s=q+d*vec2(.62,.30)*room*uStir;

  vec4 A=texture2D(uA,s); vec3 B=texture2D(uB,s).rgb;
  float n=fbm(f*1.6+w*1.4)*.8+.1, g=luma(A.rgb);
  float milky=smoothstep(.54,.80,uAmt), none=1.-smoothstep(.02,.32,uAmt);
  milky=smoothstep(n*.55,n*.55+.45,milky); none=smoothstep(n*.55,n*.55+.45,none);
  vec3 col=mix(A.rgb,B,milky);
  vec3 blk=mix(vec3(.045,.016,.009),vec3(.60,.27,.085),pow(clamp((g-.14)/.82,0.,1.),1.7))+.30*smoothstep(.86,1.,g);
  col=mix(col,blk,none);
  float milk=smoothstep(.28,.78,luma(col))*(1.-none);
  col*=mix(vec3(1.),uMilk/vec3(.984,.933,.863),milk);
  col=pow(max(col,0.),vec3(mix(.90,1.62,uDark)));
  col=mix(col,uSweet*.62,smoothstep(.80,1.,depth+(n-.5)*.2)*uRun*.42);
  col=mix(A.rgb,col,m.r);

  // the part above the line is only glass: the reflections by the rim, drawn out down the wall
  float ya=TOP*.92-(uv.y-TOP)*.10, ta=clamp((ya*890.-12.)/728.,0.,1.), side=smoothstep(.22,.94,abs(U));
  vec4 G=texture2D(uA,vec2(((741.-2.*ta)+U*(205.-49.*ta)-530.)/422.,ya));
  float gone=step(uv.y,line)*step(uv.y,BOT)*smoothstep(TOP-.012,TOP+.012,uv.y);
  float a=texture2D(uA,uv.y<line&&uv.y<TOP?uv:q).a;
  if(uv.y<line&&uv.y<TOP){vec4 R=texture2D(uA,uv);col=R.rgb;a=R.a*mix(1.,mix(.42,1.,side),smoothstep(1.,.96,uLevel));}
  float shape=texture2D(uA,vec2(uv.x,max(uv.y,TOP+.02))).a;
  col=mix(col,G.rgb+.05,gone); a=mix(a,(G.a*mix(.26,.92,side)+.04)*shape,gone);

  // caramel, honey or chocolate, running down from the rim
  vec4 k=texture2D(uD,vec2(uv.x,min(uv.y/${DRIP.toFixed(4)},1.)));
  float y2=uv.y/${DRIP.toFixed(4)}, on=k.a*step(y2,.995)*smoothstep(uRun*1.16,uRun*1.16-.10,y2)*smoothstep(0.,.03,uRun);
  vec3 sc=mix(uSweet*.30,uSweet,smoothstep(.0,.52,k.r)); sc=mix(sc,mix(uSweet,vec3(1.,.95,.84),.78),smoothstep(.5,1.,k.r));
  col=mix(col,sc,on); a=mix(a,1.,on*.97);
  gl_FragColor=vec4(col*a,a)*lit;
}`

export interface Pour {
  /** Colour of the milk. */
  milk: string
  /** 0 none to 1 mostly milk. */
  amount: number
  /** 0 light to 1 four shots. */
  dark: number
  sweet: string
  /** 0 to 1: how far the sweet stuff has run down the wall. */
  run: number
  /** 0 empty to 1 full. */
  level: number
  tilt: number
  wave: number
  /** How far off the floor it is, as a share of its height. */
  lift?: number
}

/** Where the surface of the liquid sits, as a share of the picture's height. */
export const surfaceY = (level: number) => GLASS.floor - (GLASS.floor - GLASS.top) * Math.min(1, Math.max(0, level))

/** The inside of the left wall at that height, as a share of the picture's width. */
export const wallX = (y: number) => { const t = Math.min(1, Math.max(0, (y * 890 - 12) / 728)); return (6 + 47 * t) / 422 }

const NAMES = ['uR', 'uT', 'uFlow', 'uStir', 'uAmt', 'uDark', 'uLevel', 'uTilt', 'uWave', 'uRun', 'uTall', 'uLift', 'uMilk', 'uSweet', 'uA', 'uB', 'uM', 'uD'] as const
const PICS = ['scene/glass-swirl', 'scene/glass-milky', 'scene/glass-mask', 'scene/glass-drip'] as const

export class Brew {
  readonly ok: boolean
  /** True once all the photographs are in. */
  ready = false
  private gl: WebGLRenderingContext | null
  private at = {} as Record<(typeof NAMES)[number], WebGLUniformLocation | null>
  constructor(private canvas: HTMLCanvasElement, onReady?: () => void) {
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false })
    this.gl = gl
    if (!gl) { this.ok = false; return }
    const make = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s }
    const pr = gl.createProgram()!
    gl.attachShader(pr, make(gl.VERTEX_SHADER, VERT))
    gl.attachShader(pr, make(gl.FRAGMENT_SHADER, FRAG))
    gl.bindAttribLocation(pr, 0, 'p')
    gl.linkProgram(pr)
    this.ok = !!gl.getProgramParameter(pr, gl.LINK_STATUS)
    if (!this.ok) { console.warn('Brew shader:', gl.getProgramInfoLog(pr)); return }
    gl.useProgram(pr)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    for (const n of NAMES) this.at[n] = gl.getUniformLocation(pr, n)
    let left = PICS.length
    PICS.forEach((src, i) => {
      gl.uniform1i(this.at[(['uA', 'uB', 'uM', 'uD'] as const)[i]!], i)
      const im = new Image()
      im.onload = () => {
        gl.activeTexture(gl.TEXTURE0 + i)
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im)
        for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v)
        if (!--left) { this.ready = true; onReady?.() }
      }
      im.src = img(src)
    })
  }
  /** t is wall time in seconds. Flow is how far the liquid has travelled, stir how hard it is being dragged. */
  draw(v: Pour, t: number, flow: number, stir: number) {
    const { gl, at, canvas: c } = this
    if (!gl || !this.ok || !this.ready) return
    const k = Math.min(devicePixelRatio || 1, 2)
    const w = Math.min(640, Math.round(c.clientWidth * k)), h = Math.round((w * c.clientHeight) / Math.max(1, c.clientWidth))
    if (!w || !h) return
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; gl.viewport(0, 0, w, h) }
    const col = (n: 'uMilk' | 'uSweet', hex: string) => { const [r, g, b] = rgb(hex); gl.uniform3f(at[n], r / 255, g / 255, b / 255) }
    gl.uniform2f(at.uR, w, h)
    for (const [n, x] of [['uT', t], ['uFlow', flow], ['uStir', stir], ['uAmt', v.amount], ['uDark', v.dark], ['uLevel', v.level], ['uTilt', v.tilt], ['uWave', v.wave], ['uRun', v.run], ['uTall', c.clientHeight / (c.clientWidth * (890 / 422)) > 1.05 ? FLOOR : 1], ['uLift', v.lift ?? 0]] as const) gl.uniform1f(at[n], x)
    col('uMilk', v.milk); col('uSweet', v.sweet)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}
