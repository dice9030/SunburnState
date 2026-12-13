import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { ITEMS, itemImage } from '../../data/items'
import { SITE } from '../../data/site'
import { SmartImg } from '../../lib/img'
import { pad2, usd } from '../../lib/util'

interface Props {
  index: number | null
  color: number
  onColor: (i: number) => void
  onClose: () => void
  onAdd: (i: number, qty: number, size: string) => void
}

/** "See availability" dialog: photo (flip to back), colour swatches, sizes, quantity, accordion, ADD TO STASH. */
export function ProductModal({ index, color, onColor, onClose, onAdd }: Props) {
  const open = index != null
  const [last, setLast] = useState(0)
  if (open && index !== last) setLast(index)
  const i = open ? index : last
  const it = ITEMS[i]
  const [size, setSize] = useState('M')
  const [qty, setQty] = useState(1)
  const [flipped, setFlipped] = useState(false)
  const [acc, setAcc] = useState({ d: true, s: false })
  const box = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)

  // reset per opening
  useEffect(() => {
    if (!open) return
    const def = it.sizes.includes('M') && !it.sold.includes('M') ? 'M' : it.sizes.find(z => !it.sold.includes(z)) ?? it.sizes[0]
    setSize(def); setQty(1); setFlipped(false)
    const prev = document.activeElement as HTMLElement | null
    const t = window.setTimeout(() => closeBtn.current?.focus({ preventScroll: true }), 60)
    return () => { window.clearTimeout(t); prev?.focus?.({ preventScroll: true }) }
  }, [open, it])

  // Esc closes (captured first so the rack does not also leave focus), Tab is trapped
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); onClose(); return }
      if (e.key !== 'Tab' || !box.current) return
      const f = Array.from(box.current.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input')).filter(x => x.offsetParent !== null)
      if (!f.length) return
      const first = f[0], lastEl = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus() }
      else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [open, onClose])

  const cw = it.colors?.[color]
  const front = cw
    ? (cw.modal ? { file: cw.modal, alt2: cw.img, altCls: undefined, hex: cw.hex } : { file: cw.img, alt2: color ? it.colors![0].img : null, altCls: cw.hue, hex: cw.hex })
    : { file: itemImage(i), alt2: null, altCls: undefined, hex: it.color }
  const photo = !!cw?.modal
  const colourName = cw ? cw.name : it.colorName

  return createPortal(
    <div className={`ovl modal${open ? ' open' : ''}`} aria-hidden={!open}>
      <div className="modal-bd" onClick={onClose} />
      <div className="stage">
        <div className="modal-box" role="dialog" aria-modal="true" aria-labelledby="mTitle" ref={box}>
          <div className={`m-photo${photo ? ' full' : ''}`}>
            <div className={`m-img${flipped ? ' flipped' : ''}`}>
              <SmartImg file={front.file} alt2={front.alt2} altCls={front.altCls} color={front.hex} kind={it.kind} alt={`${it.name} — front`} />
              <SmartImg file={it.back ?? front.file} alt2={it.back ? null : front.alt2} altCls={it.back ? undefined : front.altCls} color={it.back ? it.color : front.hex}
                kind={it.kind} alt={`${it.name} — back`} className="mb" style={it.back ? { transform: 'rotateY(180deg)' } : undefined} />
            </div>
            <button className="m-vb" onClick={() => setFlipped(f => !f)}>↻ {flipped ? 'View front' : 'View back'}</button>
            <p className="m-dp">DESIGNED IN PORT MIRAGE</p>
          </div>
          <div className="m-body">
            <button className="m-x" onClick={onClose} aria-label="Close" ref={closeBtn}><X aria-hidden="true" /></button>
            <p className="m-k">THE RACK / {pad2(i + 1)}</p>
            <h2 className="m-title" id="mTitle">{it.name}</h2>
            <p className="m-price">{usd(it.price)}</p>
            <p className="m-desc">{it.desc}</p>
            <p className="m-lbl">COLOUR — <span>{colourName}</span></p>
            <div className="sw" role="radiogroup" aria-label="Colour">
              {it.colors
                ? it.colors.map((c, ci) => (
                  <button key={c.name} role="radio" aria-checked={ci === color} aria-pressed={ci === color} aria-label={c.name}
                    style={{ '--c': c.hex } as React.CSSProperties} onClick={() => onColor(ci)} />
                ))
                : <button role="radio" aria-checked aria-pressed aria-label={it.colorName} style={{ '--c': it.color } as React.CSSProperties} />}
            </div>
            <p className="m-lbl">SIZE</p>
            <div className="sizes" role="radiogroup" aria-label="Size">
              {it.sizes.map(z => {
                const sold = it.sold.includes(z)
                return (
                  <button key={z} role="radio" disabled={sold} aria-label={sold ? `${z}, sold out` : z}
                    aria-checked={z === size} aria-pressed={z === size} onClick={() => setSize(z)}>{z}</button>
                )
              })}
            </div>
            <p className="stock">In stock · size {size} ships today</p>
            <div className="buy">
              <div className="stepper" role="group" aria-label="Quantity">
                <button onClick={() => setQty(q => Math.max(1, q - 1))} aria-label="Less">−</button>
                <output aria-live="polite">{qty}</output>
                <button onClick={() => setQty(q => Math.min(9, q + 1))} aria-label="More">+</button>
              </div>
              <button className="btn btn-grad m-add" onClick={() => onAdd(i, qty, size)}>ADD TO STASH +</button>
            </div>
            <div className="acc">
              <button aria-expanded={acc.d} aria-controls="accD" onClick={() => setAcc(a => ({ ...a, d: !a.d }))}><i>▼</i>DETAILS</button>
              <div className="acc-p" id="accD"><div><ul>{it.details.map(x => <li key={x}>{x}</li>)}</ul></div></div>
            </div>
            <div className="acc">
              <button aria-expanded={acc.s} aria-controls="accS" onClick={() => setAcc(a => ({ ...a, s: !a.s }))}><i>▼</i>SHIPPING &amp; RETURNS</button>
              <div className="acc-p" id="accS"><div><p>{SITE.rack.shipping}</p></div></div>
            </div>
            <p className="m-demo">{SITE.demo}</p>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
