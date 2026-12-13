import { useRef, type PointerEvent } from 'react'
import { SITE } from '../../data/site'
import { useUI } from '../../context/UIContext'
import { useInView } from '../../hooks/useInView'
import { Section } from '../Section'
import { Radar } from './Radar'
import { Sparkles } from './Sparkles'
import { Marquee } from './Marquee'

export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const bg = useRef<HTMLDivElement>(null)
  const visible = useInView(ref, { margin: 0 })
  const { reduced } = useUI()
  const h = SITE.hero
  const onMove = (e: PointerEvent) => {
    if (reduced || e.pointerType !== 'mouse' || !bg.current) return
    const x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5
    bg.current.style.transform = `translate(${-x * 14}px,${-y * 9}px) scale(1.03)`
  }
  return (
    <div onPointerMove={onMove}>
      <Section
        id="hero" className="hero" labelledBy="heroTitle" ref={ref}
        outside={<div className="bg-wrap"><div className="bg hero-bg" ref={bg} /><div className="hero-ov" /><Sparkles active={visible} /></div>}
        after={<Marquee />}
      >
        <p className="eyebrow"><i className="dot" />{h.eyebrow}</p>
        <h1 className="hero-logo" id="heroTitle">
          <span className="hl-script neon glow" data-text={SITE.brand.script}>{SITE.brand.script}</span>
          <span className="hl-state">{SITE.brand.state}</span>
        </h1>
        <p className="season">{h.seasonPre}<em>{h.seasonNum}</em>{h.seasonPost}</p>
        <p className="lede">{h.lede}</p>
        <div className="ctas">
          <a className="btn btn-grad" href="#rack">{h.ctaPrimary}</a>
          <a className="btn btn-ghost" href="#lineup">{h.ctaSecondary}</a>
        </div>
        <div className="radar-wrap"><Radar active={visible} /><span className="vert" aria-hidden="true">{h.coords}</span></div>
        <a className="scroll-cue" href="#rack" aria-label="Scroll to the rack">SCROLL<i /></a>
        <aside className="mission" aria-label="Mission">
          <p className="m-eb">{h.mission.eyebrow}</p>
          <h2>{h.mission.title}</h2>
          <p>{h.mission.text}</p>
        </aside>
      </Section>
    </div>
  )
}
