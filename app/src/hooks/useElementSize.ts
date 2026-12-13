import { useLayoutEffect, useState, type RefObject } from 'react'

/** Size of an element in CSS (design) px. Re-measured on ResizeObserver, resize, load, visibility
 *  changes and a few delayed passes: some embedded/throttled browsers deliver the first layout late.
 *  Zero sizes (element not laid out yet) are ignored and the stage-derived fallback is kept. */
export function useElementSize(ref: RefObject<HTMLElement | null>, fallback: { w: number; h: number }, deps: unknown[]) {
  const [size, setSize] = useState(fallback)
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return
    const m = () => {
      const w = el.offsetWidth, h = el.offsetHeight
      if (!w || !h) return
      setSize(o => (o.w === w && o.h === h ? o : { w, h }))
    }
    m()
    const ro = new ResizeObserver(m); ro.observe(el)
    const timers = [60, 300, 1000, 2500].map(t => window.setTimeout(m, t))
    const raf = requestAnimationFrame(m)
    window.addEventListener('resize', m); window.addEventListener('load', m); document.addEventListener('visibilitychange', m)
    return () => {
      ro.disconnect(); timers.forEach(window.clearTimeout); cancelAnimationFrame(raf)
      window.removeEventListener('resize', m); window.removeEventListener('load', m); document.removeEventListener('visibilitychange', m)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return size
}
