import { clamp } from '../../lib/util'

export interface RackGeom {
  stg: boolean; w: number; h: number; railY: number; x0: number; x1: number; footY: number
  cw: number; ch: number; hook: number; cx: number; spacing: number; restRot: number; sideRot: number
  focusTop: number; focusScale: number; persp: number; push: number
}

/** Stage mode reproduces the 960x600 frame of the video; flow mode fits a phone-sized rail. */
export function rackGeom(stg: boolean, w: number, h: number): RackGeom {
  if (stg) return { stg: true, w: 960, h: 600, railY: 150, x0: 62, x1: 898, footY: 505, cw: 200, ch: 267, hook: 40, cx: 480,
    spacing: 87, restRot: -62, sideRot: 46, focusTop: 52, focusScale: 1.2, persp: 900, push: 58 }
  const cw = Math.round(clamp(Math.min(w * 0.6, (h - 250) / 1.62), 110, 260))
  return { stg: false, w, h, railY: 26, x0: 10, x1: w - 10, footY: h - 24, cw, ch: cw * 4 / 3, hook: cw * 0.2, cx: w / 2,
    spacing: Math.max(18, cw * 0.16), restRot: -60, sideRot: 62, focusTop: 6, focusScale: 1.02, persp: 700, push: 0 }
}

export interface GarmentPose { x: number; top: number; rot: number; sc: number; zi: number; dim: boolean }

/** Pose of every garment: rest rail (with hover pull-out), browse (flow) or focus (piece lifted to the centre). */
export function rackPoses(g: RackGeom, n: number, focus: number | null, hover: number | null, active: number): GarmentPose[] {
  const topRest = g.railY - 14 * (g.hook / 40)
  const browse = !g.stg
  return Array.from({ length: n }, (_, i) => {
    let x: number, top = topRest, rot: number, sc = 1, zi: number, dim = false
    if (focus != null || browse) {
      const a = focus ?? active
      if (i === a) {
        x = g.cx; rot = 0; zi = 50
        if (focus != null) { top = g.focusTop; sc = g.focusScale }
      } else {
        if (g.stg) {
          const k = i < a ? i : i - 1
          x = g.cx + (3 - a) * 27 + (k - 2.5) * g.spacing
        } else {
          const dd = i - a
          x = g.cx + Math.sign(dd) * (g.cw * 0.5 + (Math.abs(dd) - 1) * g.spacing + 6)
        }
        rot = x < g.cx ? g.sideRot : -g.sideRot
        sc = g.stg ? 0.94 : 0.86; dim = true
        zi = 30 - Math.round(Math.abs(x - g.cx) / 20)
      }
    } else {
      x = g.cx + (i - 3) * g.spacing; rot = g.restRot; zi = 10 + i
      if (hover != null) {
        if (i < hover) x -= g.push
        else if (i > hover) x += g.push
        else { rot = 0; sc = 1.1; zi = 40 }
      }
    }
    return { x, top, rot, sc, zi, dim }
  })
}
