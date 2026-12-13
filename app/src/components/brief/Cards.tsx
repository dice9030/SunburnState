import { useRef } from 'react'
import { SITE } from '../../data/site'
import { useInView } from '../../hooks/useInView'
import { pad2 } from '../../lib/util'

function Card({ i, t, p }: { i: number; t: string; p: string }) {
  const ref = useRef<HTMLLIElement>(null)
  const inView = useInView(ref, { once: true, margin: 0.02 })
  return (
    <li className={`card${inView ? ' in' : ''}`} data-rv="" ref={ref} style={{ '--d': `${i * 0.08}s` } as React.CSSProperties}>
      <p className="cn">{pad2(i + 1)}</p><h3>{t}</h3><p>{p}</p>
    </li>
  )
}

/** Four glass cards, staggered reveal. */
export function Cards() {
  return <ol className="cards">{SITE.brief.cards.map((c, i) => <Card key={c.t} i={i} {...c} />)}</ol>
}
