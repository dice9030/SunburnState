export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
export const mod = (n: number, m: number) => ((n % m) + m) % m
export const usd = (n: number) => '$' + Math.round(n).toLocaleString('en-US')
export const pad2 = (n: number) => String(n).padStart(2, '0')

/* ---------- debug URL params (kept from the approved mockup) ----------
   ?section=hero|rack|lineup|brief  ?y=px  ?focus=1..7  ?back=1  ?color=flamingo|lagoon|sunset  ?modal=1..7
   ?look=1..6  ?isolate=1..6  ?pin=1..3  ?play=0  ?hold=1 (banners stay)  ?motion=reduce */
export const Q = new URLSearchParams(typeof location !== 'undefined' ? location.search : '')
export const qNum = (k: string) => { const v = Number(Q.get(k)); return Number.isFinite(v) && v > 0 ? v : 0 }
export const HOLD = Q.has('hold')
export const DEBUG_ACTIVE = [...Q.keys()].some(k => !['motion', 'hold'].includes(k))

export const prefersReducedMotion = () =>
  (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches) || Q.get('motion') === 'reduce'

/** hi-DPI canvas sized in design units; returns a 2D context already scaled */
export function hiDPI(cv: HTMLCanvasElement, w: number, h: number, s: number, cap = 2) {
  const k = s * Math.min(cap, window.devicePixelRatio || 1)
  cv.width = Math.max(1, Math.round(w * k)); cv.height = Math.max(1, Math.round(h * k))
  const ctx = cv.getContext('2d')!
  ctx.setTransform(k, 0, 0, k, 0, 0)
  return ctx
}
