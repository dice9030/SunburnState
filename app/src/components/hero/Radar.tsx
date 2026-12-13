import { useEffect, useRef } from 'react'
import { useStage } from '../../context/StageContext'
import { useUI } from '../../context/UIContext'
import { useLoop } from '../../hooks/useLoop'
import { hiDPI, mod } from '../../lib/util'

const BLIPS = [{ x: -15, y: -8, c: '255,60,142' }, { x: 15, y: -13, c: '245,184,74' }, { x: 9, y: 17, c: '134,224,160' }]

/** 72px radar with a rotating sweep; blips flare when the sweep passes over them. */
export function Radar({ active }: { active: boolean }) {
  const cv = useRef<HTMLCanvasElement>(null)
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null)
  const size = useRef(72)
  const { s, W } = useStage()
  const { reduced } = useUI()

  const draw = (t: number) => {
    const ctx = ctxRef.current; if (!ctx) return
    const RS = size.current, r = RS / 2, k = RS / 72
    ctx.clearRect(0, 0, RS, RS)
    ctx.save(); ctx.translate(r, r)
    ctx.beginPath(); ctx.arc(0, 0, r - 0.5, 0, Math.PI * 2); ctx.clip()
    const bg = ctx.createRadialGradient(0, 0, 2, 0, 0, r); bg.addColorStop(0, '#1a3a44'); bg.addColorStop(1, '#0d1a22')
    ctx.fillStyle = bg; ctx.fillRect(-r, -r, RS, RS)
    ctx.fillStyle = 'rgba(60,140,120,.22)'
    ctx.beginPath(); ctx.ellipse(-14 * k, 12 * k, 16 * k, 10 * k, 0.5, 0, Math.PI * 2); ctx.fill()
    ctx.beginPath(); ctx.ellipse(16 * k, -2 * k, 10 * k, 18 * k, -0.3, 0, Math.PI * 2); ctx.fill()
    ctx.strokeStyle = 'rgba(90,230,210,.18)'; ctx.lineWidth = 0.8
    ;[0.36, 0.7].forEach(f => { ctx.beginPath(); ctx.arc(0, 0, r * f, 0, Math.PI * 2); ctx.stroke() })
    ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.stroke()
    const ang = (t / 2800) * Math.PI * 2
    if ('createConicGradient' in ctx) {
      const cg = ctx.createConicGradient(ang - 1.1, 0, 0), w = 1.1 / (Math.PI * 2)
      cg.addColorStop(0, 'rgba(80,230,200,0)'); cg.addColorStop(w, 'rgba(80,230,200,.42)')
      cg.addColorStop(w + 0.001, 'rgba(80,230,200,0)'); cg.addColorStop(1, 'rgba(80,230,200,0)')
      ctx.fillStyle = cg; ctx.fillRect(-r, -r, RS, RS)
    }
    ctx.strokeStyle = 'rgba(140,255,235,.75)'; ctx.lineWidth = 1
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r); ctx.stroke()
    BLIPS.forEach(b => {
      const since = mod(ang - Math.atan2(b.y, b.x), Math.PI * 2) / (Math.PI * 2)
      const a = reduced ? 1 : 0.45 + 0.55 * (1 - since)
      ctx.fillStyle = `rgba(${b.c},${a})`; ctx.shadowColor = `rgba(${b.c},1)`; ctx.shadowBlur = 6 * a
      ctx.beginPath(); ctx.arc(b.x * k, b.y * k, 2.6 * k, 0, Math.PI * 2); ctx.fill()
    })
    ctx.shadowBlur = 0; ctx.fillStyle = '#fff'
    ctx.beginPath(); ctx.moveTo(0, -5 * k); ctx.lineTo(3.6 * k, 4 * k); ctx.lineTo(0, 2.2 * k); ctx.lineTo(-3.6 * k, 4 * k); ctx.closePath(); ctx.fill()
    ctx.restore()
    ctx.strokeStyle = 'rgba(90,230,210,.45)'; ctx.lineWidth = 1
    ctx.beginPath(); ctx.arc(r, r, r - 0.5, 0, Math.PI * 2); ctx.stroke()
  }

  useEffect(() => {
    const c = cv.current; if (!c) return
    size.current = c.offsetWidth || 72
    ctxRef.current = hiDPI(c, size.current, size.current, s)
    draw(0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s, W])
  useLoop(draw, active && !reduced, 30)
  return <canvas className="radar" ref={cv} role="img" aria-label="Radar: Port Mirage" />
}
