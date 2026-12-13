import { useEffect, useState } from 'react'

/** Scroll-spy: id of the section crossing the middle of the viewport (null while on the hero). */
export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string | null>(null)
  useEffect(() => {
    const check = () => {
      const mid = window.innerHeight * 0.46
      let cur: string | null = null
      ids.forEach(id => {
        const el = document.getElementById(id)
        if (!el) return
        const r = el.getBoundingClientRect()
        if (r.top <= mid && r.bottom > mid) cur = id
      })
      setActive(cur)
    }
    let raf = 0
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(check) }
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    const t = window.setInterval(check, 1000)
    check()
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); window.clearInterval(t); cancelAnimationFrame(raf) }
  }, [ids])
  return active
}
