import { clamp, lerp, mod } from '../../lib/util'

export interface LineupGeom {
  w: number; h: number; cx: number; feet: number; mh: number; s1: number; s2: number; up: number[]
  isoS: number; isoFeet: number; rx: number; ry: number; isoRx: number; isoRy: number
}

/** Ring layout in scene units. Stage mode matches the 960x600 frame (front model ~370px tall). */
export function lineupGeom(stg: boolean, w: number, h: number): LineupGeom {
  if (stg) {
    const mh = clamp(h * 0.68, 300, 470)
    return { w, h, cx: w / 2, feet: h - 115 * (h / 600), mh, s1: 195, s2: 292, up: [0, 25, 62, 80], isoS: 1.15, isoFeet: h - 78,
      rx: 205, ry: 32, isoRx: 222, isoRy: 36 }
  }
  const mh = Math.min(h * 0.66, w * 1.3)
  return { w, h, cx: w / 2, feet: h - 46, mh, s1: w * 0.31, s2: w * 0.45, up: [0, 14, 34, 44].map(v => (v * mh) / 400), isoS: 1, isoFeet: h - 30,
    rx: w * 0.3, ry: w * 0.05, isoRx: w * 0.34, isoRy: w * 0.055 }
}

const SLOT = [{ s: 1, o: 1, b: 1 }, { s: 0.86, o: 1, b: 0.8 }, { s: 0.67, o: 0.36, b: 0.75 }, { s: 0.52, o: 0, b: 0.6 }]
export const wrapD = (v: number) => { let x = mod(v + 3, 6) - 3; if (x === -3) x = 3; return x }

export interface ModelPose { x: number; y: number; sc: number; op: number; zi: number; front: boolean; bright: number }

/** Pose for model i given the continuous ring rotation (front = slot 0, ±1 sides, ±2 ghosts, 3 hidden behind). */
export function modelPose(g: LineupGeom, i: number, rot: number, iso: boolean, ghost: boolean): ModelPose {
  const dd = wrapD(i - rot), ad = Math.abs(dd)
  const k = Math.min(Math.floor(ad), 2), f = ad - k
  const A = SLOT[k], B = SLOT[k + 1]
  const xs = [0, g.s1, g.s2, 0]
  let x = Math.sign(dd) * lerp(xs[k], xs[k + 1], f), sc = lerp(A.s, B.s, f), op = lerp(A.o, B.o, f), up = lerp(g.up[k], g.up[k + 1], f)
  let feet = g.feet
  const front = ad < 0.5
  if (iso) { if (front) { x = 0; sc = g.isoS; up = 0; feet = g.isoFeet; op = 1 } else op = 0 }
  if (ghost && !(iso && front)) op *= 0.6
  return { x, y: feet - g.feet - up, sc, op, zi: 100 - Math.round(ad * 10), front, bright: iso ? 1 : lerp(A.b, B.b, f) }
}
