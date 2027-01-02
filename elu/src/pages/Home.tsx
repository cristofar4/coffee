import { Seam } from '../components/Seam'
import { Denim } from '../sections/Denim'
import { Fight } from '../sections/Fight'
import { Find } from '../sections/Find'
import { Fitting } from '../sections/Fitting'
import { Hands } from '../sections/Hands'
import { Hero } from '../sections/Hero'
import { Make } from '../sections/Make'
import { Papers } from '../sections/Papers'
import { Rail } from '../sections/Rail'
import { Slit } from '../sections/Slit'
import { Sun } from '../sections/Sun'
import { Talk } from '../sections/Talk'

/** One long garment: every section is a panel, and the seams between them are sewn as you scroll. */
export function Home({ onMenu }: { onMenu: () => void }) {
  return (
    <>
      <Hero onMenu={onMenu} />
      <Rail />
      <Seam />
      <Fitting />
      <Papers />
      <Denim />
      <Seam back />
      <Hands />
      <Seam />
      <Sun />
      <Fight />
      <Slit />
      <Make />
      <Seam back />
      <Find />
      <Talk />
    </>
  )
}
