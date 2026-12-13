import { useState, type CSSProperties, type ImgHTMLAttributes } from 'react'
import type { GarmentKind } from '../data/items'

export const IMG = import.meta.env.BASE_URL + 'img/'

/* ---------- drawn fallbacks: elegant silhouettes while a webp is missing ---------- */
export function shade(hex: string, f: number) {
  const n = parseInt(hex.slice(1), 16)
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255
  const t = f < 0 ? 0 : 255, p = Math.abs(f)
  r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b)
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)
}
const SHAPES: Record<GarmentKind, string> = {
  shirt: 'M255 46 L150 78 L58 250 L132 292 L168 214 L166 772 L434 772 L432 214 L468 292 L542 250 L450 78 L345 46 L300 118 Z',
  tee: 'M245 50 L148 82 L62 232 L136 274 L170 206 L168 770 L432 770 L430 206 L464 274 L538 232 L452 82 L355 50 Q300 96 245 50 Z',
  jacket: 'M250 44 L146 78 L104 210 L70 708 L142 714 L168 330 L166 768 L434 768 L432 330 L458 714 L530 708 L496 210 L454 78 L350 44 L300 112 Z',
  jersey: 'M238 44 L192 54 L174 210 L168 772 L432 772 L426 210 L408 54 L362 44 Q300 132 238 44 Z',
}
const svgURI = (s: string) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s)
export type FallbackKind = 'garment' | 'model' | 'thumb'
export const FB: Record<FallbackKind, (c: string, k?: GarmentKind) => string> = {
  garment(c, kind = 'shirt') {
    const p = SHAPES[kind]
    return svgURI(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800"><defs><linearGradient id="a" x1="0" x2="1"><stop offset="0" stop-color="${shade(c, -.35)}"/><stop offset=".45" stop-color="${c}"/><stop offset=".6" stop-color="${shade(c, .12)}"/><stop offset="1" stop-color="${shade(c, -.4)}"/></linearGradient><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient></defs><path d="${p}" fill="url(#a)"/><path d="${p}" fill="url(#b)"/><path d="M300 118 V770" stroke="#000" stroke-opacity=".22" stroke-width="3"/><g fill="#fff" fill-opacity=".16"><circle cx="230" cy="300" r="22"/><circle cx="370" cy="420" r="16"/><circle cx="250" cy="560" r="18"/><circle cx="390" cy="650" r="12"/></g></svg>`)
  },
  model(c) {
    const dk = shade(c, -.55)
    return svgURI(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 1200"><defs><linearGradient id="t" x1="0" x2="1"><stop offset="0" stop-color="${shade(c, -.3)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -.35)}"/></linearGradient><linearGradient id="l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(dk, .25)}"/><stop offset="1" stop-color="${dk}"/></linearGradient></defs><g opacity=".93"><ellipse cx="250" cy="152" rx="52" ry="64" fill="#a87562"/><rect x="226" y="200" width="48" height="50" rx="16" fill="#956352"/><path d="M158 252 Q250 214 342 252 L374 302 L396 640 L356 650 L332 384 L328 612 L172 612 L168 384 L144 650 L104 640 L126 302 Z" fill="url(#t)"/><path d="M174 600 L326 600 L318 1140 L264 1140 L252 704 L248 704 L236 1140 L182 1140 Z" fill="url(#l)"/><path d="M176 1134 h64 v36 h-82 q0-20 18-36z M260 1134 h64 q18 16 18 36 h-82z" fill="#f2ede6"/></g></svg>`)
  },
  thumb(c, kind = 'tee') {
    const p = SHAPES[kind]
    return svgURI(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#e9dccb"/><g transform="translate(22 12) scale(.093)"><path d="${p}" fill="${c}" stroke="${shade(c, -.4)}" stroke-width="10"/></g></svg>`)
  },
}

type SmartImgProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & {
  file: string | null
  fb?: FallbackKind
  color: string
  kind?: GarmentKind
  /** second attempt before the drawn fallback */
  alt2?: string | null
  /** class added while the alt2 image is shown (e.g. a hue-rotate colourway) */
  altCls?: string
  style?: CSSProperties
}

/** <img> with a two-step fallback chain: file → alt2 (+altCls) → drawn silhouette in the piece colour. */
export function SmartImg({ file, fb = 'garment', color, kind, alt2, altCls, className = '', alt = '', loading = 'lazy', ...rest }: SmartImgProps) {
  const [st, setSt] = useState({ key: `${file}|${alt2}`, step: file ? 0 : 2 })
  const key = `${file}|${alt2}`
  let step = st.step
  if (st.key !== key) { step = file ? 0 : 2; setSt({ key, step }) }
  const src = step === 0 ? IMG + file : step === 1 ? IMG + alt2 : FB[fb](color, kind)
  const cls = [className, step === 1 && altCls ? altCls : '', step === 2 ? 'is-fb' : ''].filter(Boolean).join(' ')
  return (
    <img
      {...rest}
      src={src}
      alt={alt}
      className={cls}
      loading={loading}
      decoding="async"
      draggable={false}
      onError={() => setSt({ key, step: step === 0 && alt2 ? 1 : 2 })}
    />
  )
}
