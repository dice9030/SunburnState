import { useEffect, useState } from 'react'
import { Check, Plus } from 'lucide-react'
import { LOOKS } from '../../data/looks'
import { pad2, usd } from '../../lib/util'
import { PieceThumb } from './PieceThumb'

interface Props {
  look: number
  added: boolean[]
  highlight: number | null
  reduced: boolean
  expanded: boolean
  onToggleSheet: () => void
  onAdd: (k: number) => void
  onAddAll: () => void
  onHoverRow: (k: number | null) => void
  onHold: (hold: boolean) => void
}

/** Cream panel (bottom sheet in flow mode) with the pieces of the front look. Cross-fades between looks. */
export function LookPanel({ look, added, highlight, reduced, expanded, onToggleSheet, onAdd, onAddAll, onHoverRow, onHold }: Props) {
  const [shown, setShown] = useState(look)
  const [out, setOut] = useState(false)
  useEffect(() => {
    if (look === shown) return
    if (reduced) { setShown(look); return }
    setOut(true)
    const t = window.setTimeout(() => { setShown(look); setOut(false) }, 150)
    return () => window.clearTimeout(t)
  }, [look, shown, reduced])
  const L = LOOKS[shown]
  const ad = shown === look ? added : added.map(() => false)
  const all = added.every(Boolean)
  const was = L.pieces.reduce((a, p) => a + p.price, 0)
  return (
    <aside className={`look-panel${expanded ? ' expanded' : ''}`} aria-label="Look details"
      onPointerEnter={() => onHold(true)} onPointerLeave={() => onHold(false)} onFocus={() => onHold(true)} onBlur={() => onHold(false)}>
      <button className="sheet-h" onClick={onToggleSheet} aria-label={expanded ? 'Collapse look details' : 'Expand look details'} aria-expanded={expanded} />
      <div className={`lp-swap${out ? ' out' : ''}`} aria-live="polite">
        <p className="lp-k">LOOK {pad2(shown + 1)} / {pad2(LOOKS.length)}</p>
        <h3 className="lp-name">{L.name}</h3>
        <p className="lp-tag">{L.tag}</p>
        <div className="lp-hr" />
        <p className="lp-eb">IN THIS LOOK</p>
        <ul className="lp-rows">
          {L.pieces.map((p, k) => (
            <li key={p.slug} className={`lp-row${highlight === k ? ' hl' : ''}`} onPointerEnter={() => onHoverRow(k)} onPointerLeave={() => onHoverRow(null)}>
              <div className="lp-th"><PieceThumb p={p} /><b>{k + 1}</b></div>
              <div><p className="lp-src">{p.src}</p><p className="lp-nm">{p.name.toUpperCase()}</p><p className="lp-pr">{usd(p.price)}</p></div>
              <button className={`lp-add${ad[k] ? ' done' : ''}`} onClick={() => onAdd(k)} disabled={ad[k]}
                aria-label={ad[k] ? `${p.name} is in your stash` : `Add ${p.name} to stash`}>
                {ad[k] ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="lp-bottom">
        <div className="lp-total">
          <div><p className="lp-t1">COMPLETE THE LOOK</p><p className="lp-t2">All three pieces, bundled</p></div>
          <div className="lp-tp"><s>{usd(was)}</s><b>{usd(L.bundle)}</b></div>
        </div>
        <button className={`btn btn-grad lp-cta${all ? ' done' : ''}`} onClick={onAddAll} disabled={all}>
          {all ? 'LOOK SECURED ✓' : 'ADD FULL LOOK TO STASH →'}
        </button>
      </div>
    </aside>
  )
}
