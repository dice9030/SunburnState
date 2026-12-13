import { useEffect, useState, type RefObject } from 'react'

/** Visibility of an element. Uses IntersectionObserver, plus a scroll/resize check
 *  as a fallback (some embedded/throttled browsers never fire the observer).
 *  `once` latches to true; `margin` is the fraction of the viewport trimmed top and bottom. */
export function useInView(ref: RefObject<Element | null>, { once = false, margin = 0.1, ratio = 0 } = {}) {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let done = false
    const set = (v: boolean) => {
      if (done) return
      setInView(p => (p === v ? p : v))
      if (v && once) { done = true; cleanup() }
    }
    const check = () => {
      const r = el.getBoundingClientRect(), vh = window.innerHeight
      const visible = r.top < vh * (1 - margin) && r.bottom > vh * margin && r.height > 0
      const enough = !ratio || (Math.min(r.bottom, vh) - Math.max(r.top, 0)) / Math.min(r.height, vh) >= ratio
      set(visible && enough)
    }
    const io = new IntersectionObserver(() => check(), { threshold: [0, 0.1, 0.25, 0.5, 0.75, 1], rootMargin: `-${margin * 100}% 0px -${margin * 100}% 0px` })
    io.observe(el)
    let raf = 0
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(check) }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    const t = window.setTimeout(check, 300)
    check()
    function cleanup() {
      io.disconnect(); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf); window.clearTimeout(t)
    }
    return cleanup
  }, [ref, once, margin, ratio])
  return inView
}
