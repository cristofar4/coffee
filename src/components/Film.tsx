/** Plays the Bloop film over the page. */
import { useEffect, useRef } from 'react'
import { set, useStore } from '../lib/store'
import { Icon } from './Icon'
import '../styles/film.css'

export function Film() {
  const on = useStore((s) => s.film)
  return on ? <Player /> : null
}
function Player() {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { if (!ref.current!.open) ref.current!.showModal() }, [])
  const close = () => ref.current?.close()
  return (
    <dialog className="film" ref={ref} aria-label="The Bloop film" onClose={() => set({ film: false })} onClick={(e) => e.target === e.currentTarget && close()} data-lenis-prevent>
      <video src="./film/bloop.mp4" poster="./film/poster.webp" controls autoPlay playsInline onEnded={close}>
        <track kind="captions" src="./film/bloop.vtt" srcLang="en" label="English" />
      </video>
      <button className="film-x" onClick={close} aria-label="Close the film"><Icon name="close" /></button>
    </dialog>
  )
}
