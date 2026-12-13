import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import type { Item } from '../../data/items'
import { SITE } from '../../data/site'
import { pad2, usd } from '../../lib/util'
import { ColorTags } from './ColorTags'

interface Props {
  item: Item | null
  index: number
  total: number
  back: boolean
  color: number
  reduced: boolean
  onBack: () => void
  onPrev: () => void
  onNext: () => void
  onSide: (back: boolean) => void
  onColor: (i: number) => void
  onAvail: () => void
}

/** Overlay shown in focus mode: BACK TO RACK, arrows, counter, name, price, FRONT/BACK, tags, CTA, hint. */
export function FocusUI({ item, index, total, back, color, reduced, onBack, onPrev, onNext, onSide, onColor, onAvail }: Props) {
  // crossfade the name block when the piece changes
  const [shown, setShown] = useState({ item, index })
  const [swap, setSwap] = useState(false)
  useEffect(() => {
    if (item === shown.item) return
    if (reduced || !shown.item) { setShown({ item, index }); return }
    setSwap(true)
    const t = window.setTimeout(() => { setShown({ item, index }); setSwap(false) }, 170)
    return () => window.clearTimeout(t)
  }, [item, index, reduced, shown.item])
  const it = shown.item
  return (
    <>
      <button className="back-btn fui" onClick={onBack}>BACK TO RACK <X aria-hidden="true" /></button>
      <button className="arrow prev fui" onClick={onPrev} aria-label="Previous piece"><ArrowLeft aria-hidden="true" /></button>
      <button className="arrow next fui" onClick={onNext} aria-label="Next piece"><ArrowRight aria-hidden="true" /></button>
      <div className={`f-info fui${swap ? ' swap' : ''}`} aria-live="polite">
        <div className="f-swap">
          <p className="f-count">{pad2(shown.index + 1)} / {pad2(total)}</p>
          <h3 className="f-name">{it?.name}</h3>
          <p className="f-price">{it ? usd(it.price) : ''}</p>
        </div>
        <div className="seg2" role="group" aria-label="View side">
          <button aria-pressed={!back} onClick={() => onSide(false)}>FRONT</button>
          <button aria-pressed={back} onClick={() => onSide(true)}>BACK</button>
        </div>
        {item?.colors && <ColorTags colors={item.colors} value={color} onChange={onColor} />}
        <button className="btn btn-grad f-cta" onClick={onAvail}>SEE AVAILABILITY ↗</button>
        <p className="f-hint">{SITE.rack.hint}</p>
      </div>
    </>
  )
}
