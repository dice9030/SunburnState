import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as RKeyboardEvent, type PointerEvent as RPointerEvent } from 'react'
import { ITEMS } from '../../data/items'
import { SITE } from '../../data/site'
import { useStage } from '../../context/StageContext'
import { useStash } from '../../context/StashContext'
import { useUI } from '../../context/UIContext'
import { useInView } from '../../hooks/useInView'
import { useLoop } from '../../hooks/useLoop'
import { useElementSize } from '../../hooks/useElementSize'
import { Q, clamp, lerp, mod, qNum, usd } from '../../lib/util'
import { Section } from '../Section'
import { Garment } from './Garment'
import { FocusUI } from './FocusUI'
import { ProductModal } from './ProductModal'
import { Rail } from './Rail'
import { rackGeom, rackPoses } from './geometry'

const N = ITEMS.length
const initColor = Math.max(0, ITEMS[0].colors!.findIndex(c => c.name === (Q.get('color') || '').toUpperCase()))
const initFocus = qNum('focus') ? clamp(qNum('focus'), 1, N) - 1 : qNum('modal') ? clamp(qNum('modal'), 1, N) - 1 : null

export function Rack() {
  const { stg, s, vw, vh } = useStage()
  const { reduced, showBanner, rackRequest } = useUI()
  const stash = useStash()
  const sec = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const tagRef = useRef<HTMLDivElement>(null)
  const headRef = useRef<HTMLElement>(null)
  const visible = useInView(sec, { margin: 0.2 })
  const headIn = useInView(headRef, { once: true, margin: 0.02 })

  const [focus, setFocus] = useState<number | null>(null)
  const [hover, setHover] = useState<number | null>(null)
  const [active, setActive] = useState(0)
  const [flip, setFlip] = useState<number[]>(() => ITEMS.map(() => 0))
  const [dragI, setDragI] = useState<number | null>(null)
  const [color, setColor] = useState(initColor)
  const [modal, setModal] = useState<number | null>(null)

  // flow mode: the rail adapts to the inner box (fallback derived from the stage until it is measured)
  const { W, H } = useStage()
  const size = useElementSize(inner, { w: Math.max(200, W - 24), h: Math.max(300, H - 150) }, [stg, vw, vh])
  const g = useMemo(() => rackGeom(stg, size.w, size.h), [stg, size])
  const poses = useMemo(() => rackPoses(g, N, focus, stg ? hover : null, active), [g, focus, hover, active, stg])

  /* ---------- actions ---------- */
  const ensureInView = useCallback((instant = false) => {
    const el = sec.current; if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    if (Math.abs(window.scrollY - top) > 4) window.scrollTo({ top, behavior: reduced || instant ? 'auto' : 'smooth' })
  }, [reduced])
  const focusItem = useCallback((i: number) => {
    setFocus(i); setHover(null); setFlip(ITEMS.map(() => 0)); ensureInView()
  }, [ensureInView])
  const goFocus = useCallback((i: number) => { setFocus(mod(i, N)); setFlip(ITEMS.map(() => 0)) }, [])
  const unfocus = useCallback(() => {
    if (focus != null && !stg) setActive(focus)
    setFocus(null)
    setFlip(ITEMS.map(() => 0))
  }, [stg, focus])
  const nav = useCallback((dir: number) => {
    if (focus != null) goFocus(focus + dir)
    else if (!stg) setActive(a => mod(a + dir, N))
  }, [focus, goFocus, stg])
  const setSide = (back: boolean) => {
    if (focus == null) return
    setFlip(f => {
      const n = [...f], cur = n[focus], isBack = mod(Math.round(cur / 180), 2) === 1
      if (back && !isBack) n[focus] = cur + 180
      if (!back && isBack) n[focus] = Math.round(cur / 360) * 360
      return n
    })
  }

  useEffect(() => { if (rackRequest) focusItem(rackRequest.i) }, [rackRequest, focusItem])
  // ?focus= / ?modal=: wait until the stage is measured and the rack is on screen, then focus like a click
  useEffect(() => {
    if (initFocus == null) return
    const t1 = window.setTimeout(() => {
      ensureInView(true)
      setFocus(initFocus); setHover(null)
      setFlip(ITEMS.map((_, i) => (i === initFocus && Q.has('back') ? 180 : 0)))
      if (qNum('modal')) window.setTimeout(() => setModal(initFocus), 120)
    }, 450)
    const t2 = window.setTimeout(() => ensureInView(true), 1300)
    return () => { window.clearTimeout(t1); window.clearTimeout(t2) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* ---------- hover with a short dwell, price tag with inertia ---------- */
  const hoverT = useRef(0)
  const tag = useRef({ x: 0, y: 0, tx: 0, ty: 0, vx: 0, on: false })
  const onEnter = useCallback((i: number, e: RPointerEvent) => {
    if (e.pointerType !== 'mouse' || !stg) return
    window.clearTimeout(hoverT.current)
    hoverT.current = window.setTimeout(() => setHover(h => (h === i ? h : i)), 45)
  }, [stg])
  const onLeaveRail = () => {
    window.clearTimeout(hoverT.current)
    if (stg) { setHover(null); tag.current.on = false }
  }
  const onStageMove = (e: RPointerEvent) => {
    if (!stg || e.pointerType !== 'mouse' || !stageRef.current) return
    const r = stageRef.current.getBoundingClientRect()
    const t = tag.current
    t.tx = (e.clientX - r.left) / s + 12; t.ty = (e.clientY - r.top) / s - 30
    if (!t.on) { t.x = t.tx; t.y = t.ty; t.on = true }
  }
  const tagItem = stg ? (focus == null ? hover : null) : (focus == null ? active : null)
  useLoop(() => {
    const el = tagRef.current, t = tag.current
    if (!el || !stg) return
    const k = reduced ? 1 : 0.16, dx = (t.tx - t.x) * k
    t.x += dx; t.y += (t.ty - t.y) * k; t.vx = lerp(t.vx, dx, 0.2)
    el.style.transform = `translate(${t.x.toFixed(1)}px,${t.y.toFixed(1)}px) rotate(${clamp(-4 + t.vx * 1.4, -16, 10).toFixed(2)}deg)`
  }, visible && stg && tagItem != null)

  /* ---------- click / keyboard on garments ---------- */
  const drag = useRef({ on: false, x: 0, y: 0, mode: '' as '' | 'spin' | 'swipe', base: 0, gi: -1, moved: false, id: 0 })
  const onActivate = useCallback((i: number) => {
    if (drag.current.moved) return
    if (focus == null) { if (stg || i === active) focusItem(i); else setActive(i) }
    else if (focus !== i) goFocus(i)
  }, [focus, stg, active, focusItem, goFocus])
  const onKey = useCallback((i: number, e: RKeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (focus == null) focusItem(i); else if (focus !== i) goFocus(i)
    }
  }, [focus, focusItem, goFocus])
  const onFocusEl = useCallback((i: number) => { if (stg && focus == null) setHover(i) }, [stg, focus])

  /* ---------- drag to spin (focused piece) / swipe the rail ---------- */
  const onPointerDown = (e: RPointerEvent) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest('button')) return
    const gEl = (e.target as HTMLElement).closest('.garment') as HTMLElement | null
    drag.current = { on: true, x: e.clientX, y: e.clientY, mode: '', base: 0, gi: gEl ? Number(gEl.dataset.i) : -1, moved: false, id: e.pointerId }
  }
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const d = drag.current
      if (!d.on || e.pointerId !== d.id) return
      const dx = (e.clientX - d.x) / s, dy = (e.clientY - d.y) / s
      if (!d.mode) {
        if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(dy)) { if (Math.abs(dy) > 12) d.on = false; return }
        if (focus != null && d.gi === focus) { d.mode = 'spin'; d.base = flip[focus]; setDragI(focus) }
        else if (focus != null || !stg) d.mode = 'swipe'
        else { d.on = false; return }
        d.moved = true
      }
      if (d.mode === 'spin' && focus != null) {
        const f = d.base + dx * 0.9
        setFlip(p => { const n = [...p]; n[focus] = f; return n })
      }
    }
    const up = (e: PointerEvent) => {
      const d = drag.current
      if (!d.on || e.pointerId !== d.id) return
      const dx = (e.clientX - d.x) / s
      if (d.mode === 'spin' && focus != null) {
        setDragI(null)
        requestAnimationFrame(() => setFlip(p => { const n = [...p]; n[focus] = Math.round(n[focus] / 180) * 180; return n }))
      } else if (d.mode === 'swipe' && Math.abs(dx) > 36) nav(dx < 0 ? 1 : -1)
      d.on = false; d.mode = ''
      window.setTimeout(() => { d.moved = false }, 0)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up) }
  }, [focus, flip, s, stg, nav])

  /* ---------- wheel: in focus, scroll / horizontal wheel goes to the next piece ---------- */
  const wheel = useRef({ acc: 0, lock: 0 })
  useEffect(() => {
    const el = sec.current; if (!el) return
    const onWheel = (e: WheelEvent) => {
      const horiz = Math.abs(e.deltaX) > Math.abs(e.deltaY)
      if (focus == null && !(!stg && horiz)) return
      e.preventDefault()
      const now = performance.now(), w = wheel.current
      if (now < w.lock) return
      w.acc += horiz ? e.deltaX : e.deltaY
      if (Math.abs(w.acc) > 40) { nav(w.acc > 0 ? 1 : -1); w.acc = 0; w.lock = now + 520 }
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [focus, stg, nav])

  /* ---------- keyboard: ← → in focus, Esc back to the rack ---------- */
  useEffect(() => {
    const onKeyDoc = (e: KeyboardEvent) => {
      if (modal != null || focus == null || !visible) return
      if ((e.target as HTMLElement).matches('input, textarea')) return
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); nav(e.key === 'ArrowLeft' ? -1 : 1) }
      if (e.key === 'Escape') unfocus()
    }
    document.addEventListener('keydown', onKeyDoc)
    return () => document.removeEventListener('keydown', onKeyDoc)
  }, [modal, focus, visible, nav, unfocus])

  /* ---------- stash ---------- */
  const addToStash = (i: number, qty: number, sz: string) => {
    const it = ITEMS[i]
    const colour = it.colors ? it.colors[color].name : it.colorName
    setModal(null)
    window.setTimeout(() => {
      const amount = stash.add([{ key: `item-${i}-${colour}-${sz}`, name: it.name, unit: it.price, qty, size: sz, color: colour }])
      showBanner('Stashed', amount)
    }, reduced ? 0 : 260)
  }
  useEffect(() => {
    if (!Q.has('stashed')) return
    const t = window.setTimeout(() => addToStash(focus ?? 0, 1, 'M'), 600)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const fItem = focus != null ? ITEMS[focus] : null
  const isBack = focus != null && mod(Math.round(flip[focus] / 180), 2) === 1
  const tagIt = tagItem != null ? ITEMS[tagItem] : null

  return (
    <Section
      id="rack" className={`rack${focus != null ? ' focus' : ''}`} labelledBy="rackTitle" ref={sec} stageRef={stageRef}
      outside={<div className="bg-wrap"><div className="bg rack-bg" /><div className="rack-ov" /></div>}
    >
      <div className="rack-stage-hit" onPointerMove={onStageMove}>
        <header className={`rack-head${headIn ? ' in' : ''}`} data-rv="" ref={headRef}>
          <h2 className="sec-title" id="rackTitle"><span className="num">01</span>{SITE.rack.title}</h2>
          <p className="sec-sub">{SITE.rack.sub}</p>
        </header>
        <div className="rack-inner" ref={inner} onPointerDown={onPointerDown}
          style={!stg ? ({ '--arrowY': `${g.focusTop + g.hook + g.ch * 0.4}px` } as React.CSSProperties) : undefined}>
          <Rail g={g} />
          <div className="garments" role="list" aria-label="The rack: seven pieces" onPointerLeave={onLeaveRail}>
            {ITEMS.map((it, i) => (
              <Garment key={it.slug} item={it} index={i} g={g} pose={poses[i]} flip={flip[i]} dragging={dragI === i}
                color={i === 0 ? color : 0} focused={focus === i}
                onEnter={onEnter} onActivate={onActivate} onKey={onKey} onFocusEl={onFocusEl} />
            ))}
          </div>
          <FocusUI item={fItem} index={focus ?? 0} total={N} back={isBack} color={color} reduced={reduced}
            onBack={unfocus} onPrev={() => nav(-1)} onNext={() => nav(1)} onSide={setSide}
            onColor={setColor} onAvail={() => focus != null && setModal(focus)} />
        </div>
        <div className={`price-tag${tagIt && stg ? ' on' : ''}`} ref={tagRef} aria-hidden="true">
          <i className="pd" /><span>{tagIt?.name ?? ITEMS[0].name}</span><span className="pp">{usd(tagIt?.price ?? ITEMS[0].price)}</span>
        </div>
        <p className="rack-hint">
          <span className="k-hover"><kbd>HOVER</kbd>TO PULL ·</span>
          <span><kbd>{stg ? 'CLICK' : 'TAP'}</kbd>TO TRY ON ·</span>
          <span><kbd>SWIPE</kbd>THE RAIL</span>
        </p>
        <button className="btn btn-ghost try-first" onClick={() => focusItem(0)}>TRY THE FIRST PIECE</button>
      </div>
      <ProductModal index={modal} color={color} onColor={setColor} onClose={() => setModal(null)} onAdd={addToStash} />
    </Section>
  )
}
