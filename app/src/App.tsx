import { useEffect } from 'react'
import { MotionConfig } from 'motion/react'
import { StageProvider } from './context/StageContext'
import { StashProvider } from './context/StashContext'
import { UIProvider, useUI } from './context/UIContext'
import { Header } from './components/Header'
import { Hero } from './components/hero/Hero'
import { Rack } from './components/rack/Rack'
import { Lineup } from './components/lineup/Lineup'
import { Brief } from './components/brief/Brief'
import { Banner } from './components/Banner'
import { DEBUG_ACTIVE, Q, qNum } from './lib/util'

/** ?section= (and the params that imply a section) jump straight there, with transitions frozen for a moment. */
function useDebugJump() {
  useEffect(() => {
    const root = document.documentElement
    let sec = Q.get('section')
    if (qNum('focus') || qNum('modal') || Q.has('stashed')) sec = sec || 'rack'
    if (qNum('look') || qNum('isolate') || Q.has('secured')) sec = sec || 'lineup'
    if (!DEBUG_ACTIVE) return
    root.classList.add('snap')
    const jump = () => {
      const el = sec && document.getElementById(sec)
      if (!el) return
      root.style.scrollBehavior = 'auto'
      window.scrollTo(0, el.offsetTop + (Number(Q.get('y')) || 0))
      window.setTimeout(() => { root.style.scrollBehavior = '' }, 50)
    }
    const t1 = window.setTimeout(jump, 30), t2 = window.setTimeout(jump, 400), t4 = window.setTimeout(jump, 1300)
    const t3 = window.setTimeout(() => root.classList.remove('snap'), 700)
    return () => { [t1, t2, t3, t4].forEach(window.clearTimeout) }
  }, [])
}

function Shell() {
  const { reduced } = useUI()
  useEffect(() => { document.documentElement.classList.toggle('rm', reduced) }, [reduced])
  useDebugJump()
  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
      <a className="skip" href="#rack">Skip to the rack</a>
      <Header />
      <main>
        <Hero />
        <Rack />
        <Lineup />
        <Brief />
      </main>
      <Banner />
    </MotionConfig>
  )
}

export default function App() {
  return (
    <StageProvider><UIProvider><StashProvider><Shell /></StashProvider></UIProvider></StageProvider>
  )
}
