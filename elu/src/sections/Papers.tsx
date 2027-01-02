import { useEffect, useRef, useState } from 'react'
import { img } from '../data/pieces'
import { still, useNear } from '../lib/motion'
import { theme } from '../lib/theme'
import type { Papers as Scene } from '../three/papers'
import '../styles/papers.css'

const STEPS = [
  { word: 'Cut', pic: 'prop/mk-cut', text: 'It starts as chalk on flat cloth. We cut one garment at a time, in your size, after you order.' },
  { word: 'Dye', pic: 'prop/mk-dye', text: 'Cloth goes into the vat in the morning and hangs in the yard until it is dry. No two come out the same blue.' },
  { word: 'Sew', pic: 'prop/mk-thread', text: 'One person sews your piece, from the first seam to the last button. Nobody passes it down a line.' },
  { word: 'Wear', pic: 'card/harbour', text: 'It comes folded, with a strip of the same cloth, in case you ever need a patch.' },
]
export function Papers() {
  const [root, near] = useNear<HTMLElement>('120%'); const cv = useRef<HTMLCanvasElement>(null); const [step, setStep] = useState(0); const [flat, setFlat] = useState(still)
  useEffect(() => {
    if (!near || flat) return
    const el = root.current!; let scene: Scene | null = null; let gone = false; let seen = false
    const read = () => { const r = el.getBoundingClientRect(); const p = -r.top / Math.max(1, r.height - window.innerHeight); const q = p * 3.5 - 0.25; scene?.progress(q); setStep(Math.max(0, Math.min(3, Math.round(q)))) }
    const point = (e: PointerEvent) => { if (e.pointerType === 'mouse') scene?.point((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2) }
    const size = () => { scene?.size(); read() }
    const io = new IntersectionObserver((es) => { seen = es[es.length - 1]!.isIntersecting; if (seen) scene?.start(); else scene?.stop() }); io.observe(el)
    const un = theme.sub(() => scene?.dark(theme.get().t))
    void import('../three/papers').then(async ({ Papers: P }) => { if (gone) return; const s = new P(cv.current!); await s.build(); if (gone) { s.dispose(); return } scene = s; s.dark(theme.get().t); read(); s.jump(); s.draw(); cv.current!.dataset.ready = 'true'; if (seen) s.start() }).catch(() => { if (!gone) setFlat(true) })
    window.addEventListener('scroll', read, { passive: true }); window.addEventListener('resize', size); window.addEventListener('pointermove', point, { passive: true })
    return () => { gone = true; io.disconnect(); un(); window.removeEventListener('scroll', read); window.removeEventListener('resize', size); window.removeEventListener('pointermove', point); scene?.dispose() }
  }, [near, flat, root])
  return (
    <section ref={root} className="pap" id="making" data-flat={flat} aria-labelledby="pap-h">
      <div className="pap__pin">
        {!flat && <canvas ref={cv} aria-hidden="true" />}
        <h2 id="pap-h" className="h-xl">From flat cloth<br />to your shoulders</h2>
        <ol>{STEPS.map((s, i) => <li key={s.word} data-on={i === step}>{flat && <img src={img(s.pic)} alt="" loading="lazy" />}<h3>{s.word}</h3><p>{s.text}</p></li>)}</ol>
      </div>
    </section>
  )
}
