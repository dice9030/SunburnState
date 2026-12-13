import { useEffect, useRef } from 'react'
import { clamp, easeOut, lerp, usd } from '../lib/util'
import { useUI } from '../context/UIContext'

const DIGITS = 8

/** Odometer: each column only rolls when the lower columns roll over (like a real counter). */
function place(cols: (HTMLSpanElement | null)[], v: number) {
  for (let k = 0; k < DIGITS; k++) {
    const p10 = Math.pow(10, k)
    const frac = clamp((v % p10) - (p10 - 1), 0, 1)
    const p = (Math.floor(v / p10) % 10) + frac
    const el = cols[k]
    if (el) el.style.transform = `translateY(${-p * 1.15}em)`
  }
}

export function MoneyRoller({ value }: { value: number }) {
  const { reduced } = useUI()
  const cols = useRef<(HTMLSpanElement | null)[]>([])
  const shown = useRef(value)
  const wrap = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const from = shown.current, to = value
    if (from === to) { place(cols.current, to); return }
    shown.current = to
    if (reduced) { place(cols.current, to); return }
    const w = wrap.current
    if (w) { w.classList.remove('bump'); void w.offsetWidth; w.classList.add('bump') }
    const t0 = performance.now(), dur = 800
    let raf = 0
    const step = (now: number) => {
      const t = clamp((now - t0) / dur, 0, 1)
      place(cols.current, lerp(from, to, easeOut(t)))
      if (t < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => { cancelAnimationFrame(raf); place(cols.current, to) }
  }, [value, reduced])
  return (
    <div className="money" ref={wrap} role="status" aria-label={`Stash total ${usd(value)}`}>
      <span aria-hidden="true">$</span>
      <span className="digits" aria-hidden="true">
        {Array.from({ length: DIGITS }, (_, i) => {
          const k = DIGITS - 1 - i
          return (
            <span className="dg" key={k}>
              <span ref={el => { cols.current[k] = el }}>
                {'01234567890'.split('').map((n, j) => <i key={j}>{n}</i>)}
              </span>
            </span>
          )
        })}
      </span>
    </div>
  )
}
