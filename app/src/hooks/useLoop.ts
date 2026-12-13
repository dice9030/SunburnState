import { useEffect, useRef } from 'react'

/** requestAnimationFrame loop that only runs while `active`. The callback can change between renders. */
export function useLoop(cb: (t: number) => void, active: boolean, fpsCap = 0) {
  const ref = useRef(cb)
  useEffect(() => { ref.current = cb })
  useEffect(() => {
    if (!active) return
    let raf = 0, last = 0
    const step = (t: number) => {
      if (!fpsCap || t - last >= 1000 / fpsCap) { ref.current(t); last = t }
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [active, fpsCap])
}
