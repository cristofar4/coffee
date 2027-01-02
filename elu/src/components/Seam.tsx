import { useRef } from 'react'
import { ScrollTrigger, still, useGsap } from '../lib/motion'
import '../styles/seam.css'

/** Every section is a panel of cloth. Scrolling sews it to the next one. */
export function Seam({ back = false }: { back?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useGsap(ref, (el) => {
    if (still()) { el.style.setProperty('--p', '1'); return }
    ScrollTrigger.create({ trigger: el, start: 'top 96%', end: 'top 34%', onUpdate: (s) => el.style.setProperty('--p', s.progress.toFixed(4)), onRefresh: (s) => el.style.setProperty('--p', s.progress.toFixed(4)) })
  })
  return (
    <div ref={ref} className="seam" data-back={back} aria-hidden="true">
      <i className="seam__holes" /><i className="seam__thread" />
      <svg className="seam__needle" viewBox="0 0 92 22" width="92" height="22"><path d="M2 11 74 6.500c8-.500 16 1.500 16 4.500s-8 5-16 4.500L2 11Z" /><path className="seam__eye" d="M76 11h8" /></svg>
    </div>
  )
}
