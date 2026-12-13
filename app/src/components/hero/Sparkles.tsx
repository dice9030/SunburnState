import { useEffect, useRef } from 'react'
import { useStage } from '../../context/StageContext'
import { useUI } from '../../context/UIContext'
import { useLoop } from '../../hooks/useLoop'

interface P { x: number; y: number; r: number; v: number; p: number; c: string }
const COLS = ['255,255,255', '255,120,190', '255,200,140']

/** Soft glints drifting up over the left half of the hero (additive blend). */
export function Sparkles({ active }: { active: boolean }) {
  const cv = useRef<HTMLCanvasElement>(null)
  const st = useRef<{ ctx: CanvasRenderingContext2D | null; w: number; h: number; parts: P[] }>({ ctx: null, w: 0, h: 0, parts: [] })
  const { stg, vw, vh } = useStage()
  const { reduced } = useUI()

  const part = (init: boolean): P => {
    const { w, h } = st.current
    return { x: Math.random() * w * 0.62, y: init ? Math.random() * h : h * (0.5 + Math.random() * 0.5), r: 0.5 + Math.random() * 1.6,
      v: 0.08 + Math.random() * 0.25, p: Math.random() * 6.28, c: COLS[(Math.random() * 3) | 0] }
  }
  useEffect(() => {
    const c = cv.current; if (!c) return
    const w = c.offsetWidth, h = c.offsetHeight, k = Math.min(1.5, window.devicePixelRatio || 1)
    c.width = w * k; c.height = h * k
    const ctx = c.getContext('2d'); ctx?.setTransform(k, 0, 0, k, 0, 0)
    st.current = { ctx, w, h, parts: [] }
    st.current.parts = Array.from({ length: stg ? 46 : 24 }, () => part(true))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stg, vw, vh])

  useLoop(t => {
    const { ctx, w, h, parts } = st.current; if (!ctx) return
    ctx.clearRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'lighter'
    parts.forEach((p, i) => {
      p.y -= p.v; p.x += Math.sin(t / 1600 + p.p) * 0.12
      if (p.y < -10) parts[i] = part(false)
      const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t / 420 + p.p))
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4)
      g.addColorStop(0, `rgba(${p.c},${a})`); g.addColorStop(1, `rgba(${p.c},0)`)
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2); ctx.fill()
    })
    ctx.globalCompositeOperation = 'source-over'
  }, active && !reduced, 30)
  return <canvas className="glints" ref={cv} aria-hidden="true" />
}
