import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

/** Scale model shared by every section.
 *  stage mode (>= 900px): the 960x600 grid of the video, scaled by s = min(vw/960, vh/600).
 *  flow mode  (<  900px): content re-laid on a ~300px wide grid, s in [1.2, 1.4]. */
export interface StageMetrics { s: number; W: number; H: number; stg: boolean; vw: number; vh: number; burger: boolean }

export function measureStage(): StageMetrics {
  const d = document.documentElement
  const vw = d.clientWidth || window.innerWidth, vh = window.innerHeight
  const stg = vw >= 900 && vh >= 460
  const s = stg ? Math.min(vw / 960, vh / 600) : Math.min(1.4, Math.max(1.2, vw / 300))
  const m = { s, W: vw / s, H: vh / s, stg, vw, vh, burger: vw < 820 }
  d.classList.toggle('stg', stg); d.classList.toggle('flow', !stg); d.classList.toggle('burger', m.burger); d.classList.toggle('nar', vw <= 720)
  d.style.setProperty('--s', String(s)); d.style.setProperty('--W', m.W + 'px'); d.style.setProperty('--H', m.H + 'px')
  return m
}

const StageCtx = createContext<StageMetrics | null>(null)

export function StageProvider({ children }: { children: ReactNode }) {
  const [m, setM] = useState<StageMetrics>(measureStage)
  useEffect(() => {
    let t = 0
    const update = () => {
      window.clearTimeout(t)
      t = window.setTimeout(() => {
        const n = measureStage()
        setM(o => (o.vw === n.vw && o.vh === n.vh && o.s === n.s ? o : n))
      }, 80)
    }
    const now = () => { const n = measureStage(); setM(o => (o.vw === n.vw && o.vh === n.vh && o.s === n.s ? o : n)) }
    window.addEventListener('resize', update)
    window.addEventListener('load', now)
    document.addEventListener('visibilitychange', now)
    // the scrollbar appearing changes clientWidth without a resize event
    const ro = new ResizeObserver(update)
    ro.observe(document.documentElement)
    // late first layout in embedded / throttled browsers
    const passes = [0, 250, 900, 2000].map(d => window.setTimeout(now, d))
    return () => {
      window.removeEventListener('resize', update); window.removeEventListener('load', now); document.removeEventListener('visibilitychange', now)
      ro.disconnect(); window.clearTimeout(t); passes.forEach(window.clearTimeout)
    }
  }, [])
  return <StageCtx.Provider value={m}>{children}</StageCtx.Provider>
}

export function useStage() {
  const v = useContext(StageCtx)
  if (!v) throw new Error('useStage outside StageProvider')
  return v
}
