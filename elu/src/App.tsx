import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { Bag } from './components/Bag'
import { Footer } from './components/Footer'
import { Menu, Nav } from './components/Nav'
import { catName, mustPiece } from './data/pieces'
import { ScrollTrigger, still } from './lib/motion'
import { parse, useRoute, type Route } from './lib/route'
import { Home } from './pages/Home'

const Shop = lazy(() => import('./pages/Shop'))
const PiecePage = lazy(() => import('./pages/PiecePage'))
const Checkout = lazy(() => import('./pages/Checkout'))
const OrderPage = lazy(() => import('./pages/OrderPage'))

const HOME = document.title
const titleOf = (r: Route) => { const t = r.page === 'piece' ? mustPiece(r.id).name : r.page === 'shop' ? (r.cat ? catName(r.cat) : 'All clothes') : r.page === 'checkout' ? 'Check out' : r.page === 'order' ? 'Your order' : ''; return t ? `${t} | Èlú` : HOME }

export function App() {
  const route = useRoute(); const [menu, setMenu] = useState(false)
  const before = useRef(route.page); const from = before.current; useEffect(() => { before.current = route.page }, [route])
  // a new page says its name, and the keyboard starts again at the top of it
  const page = route.page === 'piece' ? route.id : route.page; const was = useRef(page)
  useEffect(() => { document.title = titleOf(route); if (was.current !== page) { was.current = page; document.getElementById('main')?.focus({ preventScroll: true }) } }, [route, page])
  // #names inside the home page glide; everything else starts at the top
  useEffect(() => {
    setMenu(false)
    if (route.page !== 'home') { if (!(route.page === 'shop' && from === 'piece')) window.scrollTo(0, 0); return }
    const id = route.at ?? 'top'; let tries = 0
    const glide = () => { const el = document.getElementById(id); if (!el) { if (tries++ < 20) window.setTimeout(glide, 50); return } ScrollTrigger.refresh(); window.scrollTo({ top: id === 'top' ? 0 : el.getBoundingClientRect().top + window.scrollY - 76, behavior: still() ? 'auto' : 'smooth' }) }
    if (route.at) glide()
  }, [route])
  useEffect(() => {
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return
      const h = a.getAttribute('href')!; const to = parse(h)
      if (to.page === 'home' && h === window.location.hash) { e.preventDefault(); window.dispatchEvent(new HashChangeEvent('hashchange')); const el = document.getElementById(to.at ?? 'top'); if (el) window.scrollTo({ top: to.at === 'top' ? 0 : el.getBoundingClientRect().top + window.scrollY - 76, behavior: still() ? 'auto' : 'smooth' }) }
    }
    document.addEventListener('click', click); return () => document.removeEventListener('click', click)
  }, [])
  return (
    <>
      <a href="#main" className="skip" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>Skip to the clothes</a>
      <Nav onMenu={() => setMenu(true)} />
      <main id="main" tabIndex={-1}>{route.page === 'home' ? <Home onMenu={() => setMenu(true)} /> : (
        <Suspense fallback={<div className="wait" />}>
          {route.page === 'shop' && <Shop cat={route.cat} back={from === 'piece'} />}
          {route.page === 'piece' && <PiecePage id={route.id} />}
          {route.page === 'checkout' && <Checkout />}
          {route.page === 'order' && <OrderPage />}
        </Suspense>
      )}</main>
      <Footer />
      <Menu open={menu} close={() => setMenu(false)} />
      <Bag />
    </>
  )
}
