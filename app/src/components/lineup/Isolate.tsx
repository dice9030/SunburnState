import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { Look } from '../../data/looks'
import { clamp, usd } from '../../lib/util'
import type { LineupGeom } from './geometry'
import { PieceThumb } from './PieceThumb'

interface Props {
  look: Look
  g: LineupGeom
  open: boolean
  pop: number | null
  added: boolean[]
  reduced: boolean
  onPin: (k: number) => void
  onHoverPin: (k: number | null) => void
  onView: (item: number) => void
  onAdd: (k: number) => void
}

/** Numbered pulsing pins over the isolated model + cream popover for the selected piece. */
export function Isolate({ look, g, open, pop, added, reduced, onPin, onHoverPin, onView, onAdd }: Props) {
  const mw = (g.mh * 500) / 1200
  const pos = look.pieces.map(p => ({
    x: g.cx + (p.pin[0] - 0.5) * mw * g.isoS,
    y: g.isoFeet + (p.pin[1] - 0.975) * g.mh * g.isoS,
  }))
  // pins appear staggered once the model has settled
  const [shown, setShown] = useState(false)
  useEffect(() => {
    if (!open) { setShown(false); return }
    const t = window.setTimeout(() => setShown(true), reduced ? 0 : 380)
    return () => window.clearTimeout(t)
  }, [open, reduced])

  let pp: { left: number; top: number; flip: boolean } | null = null
  if (pop != null && open) {
    const { x, y } = pos[pop]
    let left = x + 18, flip = false
    if (left + 166 > g.w - 8) { left = x - 18 - 166; flip = true }
    pp = { left: clamp(left, 8, g.w - 174), top: clamp(y - 34, g.w < 600 ? 92 : 50, g.h - 110), flip }
  }
  const p = pop != null ? look.pieces[pop] : null

  return (
    <>
      <div className="pins">
        {open && look.pieces.map((pc, k) => (
          <button key={pc.slug}
            className={`pin${shown ? ' shown' : ''}${pop === k ? ' on' : added[k] && pop !== k ? ' got' : ''}`}
            style={{ left: pos[k].x, top: pos[k].y, transitionDelay: shown ? `${k * 0.1}s` : '0s', '--d': `${k * 0.1}s` } as React.CSSProperties}
            aria-label={`${k + 1}: ${pc.name}`} aria-expanded={pop === k}
            onClick={e => { e.stopPropagation(); onPin(k) }}
            onPointerEnter={e => { if (e.pointerType === 'mouse') onHoverPin(k) }}
            onPointerLeave={() => onHoverPin(null)}>
            {k + 1}
          </button>
        ))}
      </div>
      <AnimatePresence>
        {pp && p && (
          <motion.div key={pop} className="popover open" role="dialog" aria-label={p.name}
            style={{ left: pp.left, top: pp.top, transformOrigin: pp.flip ? '100% 50%' : '0 50%', opacity: 1 }}
            initial={reduced ? false : { opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
            onClick={e => e.stopPropagation()}>
            <div className="pp-row">
              <div className="th"><PieceThumb p={p} eager /></div>
              <div><p className="pp-name">{p.name.toUpperCase()}</p><p className="pp-price">{usd(p.price)}</p></div>
            </div>
            {p.item != null
              ? <button className="pp-btn" onClick={() => onView(p.item!)}>View piece</button>
              : <button className={`pp-btn${added[pop!] ? ' done' : ''}`} onClick={() => onAdd(pop!)} disabled={added[pop!]}>
                  {added[pop!] ? 'In your stash ✓' : 'Add to stash +'}
                </button>}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
