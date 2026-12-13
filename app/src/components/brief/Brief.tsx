import { useRef } from 'react'
import { SITE } from '../../data/site'
import { useInView } from '../../hooks/useInView'
import { Footer } from '../Footer'
import { Section } from '../Section'
import { Cards } from './Cards'
import { Finale } from './Finale'
import { OutrunSun } from './OutrunSun'

export function Brief() {
  const sec = useRef<HTMLElement>(null)
  const head = useRef<HTMLElement>(null)
  const headIn = useInView(head, { once: true, margin: 0.02 })
  return (
    <Section id="brief" className="brief" labelledBy="briefTitle" ref={sec}>
      <div className="brief-lower">
        <OutrunSun section={sec} />
        <Finale />
      </div>
      <header className={`brief-head${headIn ? ' in' : ''}`} data-rv="" ref={head}>
        <h2 className="sec-title" id="briefTitle"><span className="num">03</span>{SITE.brief.title}</h2>
        <p className="sec-sub">{SITE.brief.sub}</p>
      </header>
      <Cards />
      <Footer />
    </Section>
  )
}
