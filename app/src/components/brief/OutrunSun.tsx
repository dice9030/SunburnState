import { useEffect, useRef, type RefObject } from 'react'
import { useStage } from '../../context/StageContext'
import { useUI } from '../../context/UIContext'
import { clamp, easeOut, hiDPI } from '../../lib/util'

const GAPS = [[0.1, 0.045], [0.28, 0.07], [0.46, 0.09], [0.64, 0.105], [0.82, 0.12]]

/** Striped outrun sun that rises (translate + scale) as the brief scrolls in. */
export function OutrunSun({ section }: { section: RefObject<HTMLElement | null> }) {
  const cv = useRef<HTMLCanvasElement>(null)
  const { s, vw, vh } = useStage()
  const { reduced } = useUI()
  useEffect(() => {
    const c = cv.current; if (!c) return
    const size = c.offsetWidth || 640
    const ctx = hiDPI(c, size, size, s); if (!ctx) return
    const m = size / 2, r = size * 0.469
    ctx.clearRect(0, 0, size, size)
    const halo = ctx.createRadialGradient(m, m, r * 0.8, m, m, r * 1.07)
    halo.addColorStop(0, 'rgba(255,90,140,.16)'); halo.addColorStop(1, 'rgba(255,90,140,0)')
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(m, m, r * 1.07, 0, Math.PI * 2); ctx.fill()
    const gr = ctx.createLinearGradient(0, m - r, 0, m + r)
    gr.addColorStop(0, '#a0713e'); gr.addColorStop(0.3, '#86523f'); gr.addColorStop(0.55, '#7d3d4b'); gr.addColorStop(0.78, '#9a3462'); gr.addColorStop(1, '#a8336a')
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(m, m, r, 0, Math.PI * 2); ctx.fill()
    ctx.globalCompositeOperation = 'destination-out'
    GAPS.forEach(([o, h]) => ctx.fillRect(0, m + o * r, size, h * r))
    ctx.globalCompositeOperation = 'source-over'
  }, [s, vw, vh])
  useEffect(() => {
    const on = () => {
      const c = cv.current, el = section.current; if (!c || !el) return
      const r = el.getBoundingClientRect(), h = window.innerHeight
      const e = easeOut(reduced ? 1 : clamp((h - r.top) / (h * 1.05), 0, 1))
      c.style.transform = `translate(0,${((1 - e) * 220).toFixed(1)}px) scale(${(0.72 + 0.28 * e).toFixed(3)})`
    }
    on()
    window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [section, reduced, vw, vh])
  return <canvas className="sun" ref={cv} aria-hidden="true" />
}
