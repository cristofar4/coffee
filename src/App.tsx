import { useEffect } from 'react'
import { SHOP } from './config'
import { useStore } from './lib/store'
import { holdScroll, startScroll } from './lib/scroll'
import type { Route } from './lib/route'
import { Drops } from './components/Drops'
import { Film } from './components/Film'
import { Nav } from './components/Nav'
import { Product } from './components/Product'
import { Tide } from './components/Tide'
import { Hero } from './sections/Hero'
import { Finder } from './sections/Finder'
import { Shades } from './sections/Shades'
import { Menu } from './sections/Menu'
import { Strings } from './sections/Strings'
import { Sliced } from './sections/Sliced'
import { Night } from './sections/Night'
import { Ways } from './sections/Ways'
import { Stay } from './sections/Stay'
import { Footer } from './sections/Footer'
import { Checkout } from './pages/Checkout'
import { Track } from './pages/Track'

export function App() {
  const held = useStore((s) => s.panel !== 'bar' || !!s.product || s.film)
  useEffect(startScroll, [])
  useEffect(() => holdScroll(held), [held])
  return (
    <>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <filter id="goo" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b" />
          <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
        </filter>
      </svg>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>Skip to the page</a>
      <Nav />
      <Drops />
      <Product />
      <Film />
      <Tide>{(r) => <main id="main" tabIndex={-1}><Page route={r} /></main>}</Tide>
    </>
  )
}

function Page({ route: r }: { route: Route }) {
  const title = r.page === 'checkout' ? 'Checkout' : r.page === 'order' ? `Order ${r.no}` : ''
  useEffect(() => { document.title = title ? `${title}, ${SHOP.name}` : `${SHOP.name} coffee, ${SHOP.city}` }, [title])
  if (r.page === 'checkout') return <Checkout />
  if (r.page === 'order') return <Track no={r.no} />
  return (
    <>
      <Hero />
      <Finder />
      <Shades />
      <Menu />
      <Strings />
      <Sliced />
      <Night />
      <Ways />
      <Stay />
      <Footer />
    </>
  )
}
