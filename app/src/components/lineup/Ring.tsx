import { useEffect, useRef } from 'react'
import { useStage } from '../../context/StageContext'
import { useUI } from '../../context/UIContext'
import { useLoop } from '../../hooks/useLoop'
import { hiDPI, lerp } from '../../lib/util'
import type { LineupGeom } from './geometry'

/** Elliptical floor ring: rotating pink→violet→teal conic stroke, dashed inner ring and a white comet. */
export function Ring({ g, iso, active }: { g: LineupGeom; iso: boolean; active: boolean }) {
  const cv = useRef<HTMLCanvasElement>(null)
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null)
  const R = useRef({ cx: 0, cy: 0, rx: 0, ry: 0, init: false })
  const { s } = useStage()
  const { reduced } = useUI()

  const draw = (t: number) => {
    const ctx = ctxRef.current; if (!ctx) return
    const tcx = g.cx, tcy = iso ? g.isoFeet - 26 * (g.isoRy / 36) : g.feet - 23 * (g.ry / 32)
    const trx = iso ? g.isoRx : g.rx, tryy = iso ? g.isoRy : g.ry
    const r = R.current
    if (!r.init || reduced) Object.assign(r, { cx: tcx, cy: tcy, rx: trx, ry: tryy, init: true })
    else { r.cx = lerp(r.cx, tcx, 0.08); r.cy = lerp(r.cy, tcy, 0.08); r.rx = lerp(r.rx, trx, 0.08); r.ry = lerp(r.ry, tryy, 0.08) }
    const { cx, cy, rx, ry } = r
    ctx.clearRect(0, 0, g.w, g.h)
    const a = t * 0.0007
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, ry / rx)
    const fg = ctx.createRadialGradient(0, 0, 0, 0, 0, rx * 1.05)
    fg.addColorStop(0, 'rgba(255,60,142,.14)'); fg.addColorStop(0.7, 'rgba(120,60,255,.06)'); fg.addColorStop(1, 'rgba(255,60,142,0)')
    ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(0, 0, rx * 1.05, 0, Math.PI * 2); ctx.fill()
    ctx.restore()
    let st: string | CanvasGradient = 'rgba(255,60,142,.85)'
    if ('createConicGradient' in ctx) {
      const cg = ctx.createConicGradient(a, cx, cy)
      cg.addColorStop(0, 'rgba(255,60,142,.95)'); cg.addColorStop(0.22, 'rgba(150,80,255,.55)'); cg.addColorStop(0.48, 'rgba(40,230,220,.9)')
      cg.addColorStop(0.74, 'rgba(255,110,200,.5)'); cg.addColorStop(1, 'rgba(255,60,142,.95)')
      st = cg
    }
    ctx.lineWidth = 1.6; ctx.strokeStyle = st; ctx.shadowColor = 'rgba(255,60,142,.9)'; ctx.shadowBlur = 10
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke()
    ctx.shadowBlur = 0
    ctx.setLineDash([4, 9]); ctx.lineDashOffset = -t * 0.02; ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(80,240,230,.35)'
    ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.84, ry * 0.84, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([])
    const ca = t * 0.0016
    for (let i = 0; i < 14; i++) {
      const aa = ca - i * 0.045
      ctx.fillStyle = `rgba(255,255,255,${(0.9 * (1 - i / 14)).toFixed(3)})`
      ctx.beginPath(); ctx.arc(cx + Math.cos(aa) * rx, cy + Math.sin(aa) * ry, 1.7 * (1 - i / 18), 0, Math.PI * 2); ctx.fill()
    }
  }

  useEffect(() => {
    const c = cv.current; if (!c) return
    ctxRef.current = hiDPI(c, g.w, g.h, s)
    R.current.init = false
    draw(0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g, s])
  useEffect(() => { if (reduced) draw(0) })
  useLoop(draw, active && !reduced)
  return <canvas className="ring" ref={cv} aria-hidden="true" />
}
