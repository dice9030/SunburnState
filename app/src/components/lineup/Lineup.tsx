import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { ArrowLeft, ArrowRight, Pause, Play, X } from 'lucide-react'
import { AUTOPLAY_MS, LOOKS, START_LOOK } from '../../data/looks'
import { SITE } from '../../data/site'
import { useStage } from '../../context/StageContext'
import { useStash } from '../../context/StashContext'
import { useUI } from '../../context/UIContext'
import { useInView } from '../../hooks/useInView'
import { useLoop } from '../../hooks/useLoop'
import { useElementSize } from '../../hooks/useElementSize'
import { SmartImg } from '../../lib/img'
import { Q, clamp, mod, pad2, qNum } from '../../lib/util'
import { Section } from '../Section'
import { Isolate } from './Isolate'
import { LookPanel } from './LookPanel'
import { Ring } from './Ring'
import { lineupGeom, modelPose } from './geometry'

const lookKey = (l: number, k: number) => `look-${l}-${k}`
const initLook = qNum('isolate') ? clamp(qNum('isolate'), 1, 6) - 1 : qNum('look') ? clamp(qNum('look'), 1, 6) - 1 : START_LOOK

export function Lineup() {
  const { stg, s, vw, vh } = useStage()
  const { reduced, showBanner, requestRackFocus } = useUI()
  const stash = useStash()
  const sec = useRef<HTMLElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const visible = useInView(sec, { margin: 0 })
  const entered = useInView(sec, { once: true, margin: 0.2 })

  // `target` is the settled (integer, unwrapped) ring position; `dragRot` the live value while dragging
  const [target, setTarget] = useState(initLook)
  const [dragRot, setDragRot] = useState<number | null>(null)
  const rot = dragRot ?? target
  const cur = mod(target, 6)
  const [iso, setIso] = useState(qNum('isolate') > 0)
  const [playing, setPlaying] = useState(!reduced && Q.get('play') !== '0')
  const [pop, setPop] = useState<number | null>(qNum('isolate') && qNum('pin') ? clamp(qNum('pin'), 1, 3) - 1 : null)
  const [hl, setHl] = useState<number | null>(null)
  const [dragging, setDragging] = useState(false)
  const [sheet, setSheet] = useState(false)
  const [runKey, setRunKey] = useState(0)
  const hold = useRef(false)
  const lastStep = useRef(0)

  // scene box: 73.5% of the stage on desktop, full width above the sheet on phones (fallback until measured)
  const { W, H } = useStage()
  const size = useElementSize(scene, stg ? { w: W * 0.735, h: H } : { w: W, h: H * 0.57 }, [stg, vw, vh])
  const g = useMemo(() => lineupGeom(stg, size.w, size.h), [stg, size])
  const added = LOOKS[cur].pieces.map((_, k) => stash.has(lookKey(cur, k)))

  /* ---------- rotation ---------- */
  const goLook = useCallback((n: number) => {
    n = mod(n, 6)
    setTarget(t => {
      let delta = n - mod(t, 6)
      if (delta > 3) delta -= 6
      if (delta < -3) delta += 6
      return t + delta
    })
    setPop(null); setHl(null)
    setRunKey(k => k + 1)
    lastStep.current = performance.now()
  }, [])
  const isolate = useCallback((on: boolean) => {
    setIso(on); setPop(null); setHl(null)
    lastStep.current = performance.now(); setRunKey(k => k + 1)
  }, [])

  useLoop(t => {
    if (!lastStep.current) lastStep.current = t
    if (t - lastStep.current > AUTOPLAY_MS) goLook(cur + 1)
  }, visible && playing && !iso && !dragging && !reduced && !hold.current)

  /* ---------- drag to spin ---------- */
  const drag = useRef({ on: false, x: 0, y: 0, base: 0, moved: false, id: 0 })
  const onPointerDown = (e: RPointerEvent) => {
    if (iso || e.button !== 0 || (e.target as HTMLElement).closest('button:not(.model), .popover')) return
    drag.current = { on: true, x: e.clientX, y: e.clientY, base: rot, moved: false, id: e.pointerId }
  }
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const d = drag.current
      if (!d.on || e.pointerId !== d.id) return
      const dx = (e.clientX - d.x) / s, dy = (e.clientY - d.y) / s
      if (!d.moved) {
        if (Math.abs(dx) < 7) { if (Math.abs(dy) > 12) d.on = false; return }
        d.moved = true; setDragging(true)
      }
      setDragRot(d.base - dx / (g.s1 * 1.1))
    }
    const up = (e: PointerEvent) => {
      const d = drag.current
      if (!d.on || e.pointerId !== d.id) return
      d.on = false
      if (d.moved) {
        setDragging(false)
        setTarget(Math.round(d.base - (e.clientX - d.x) / s / (g.s1 * 1.1)))
        setDragRot(null)
        setRunKey(k => k + 1)
        lastStep.current = performance.now()
        window.setTimeout(() => { d.moved = false }, 0)
      }
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up) }
  }, [s, g.s1])

  /* ---------- keyboard ---------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!visible || (e.target as HTMLElement).matches('input, textarea')) return
      if (document.querySelector('.modal.open, .rack.focus')) return
      if (e.key === 'Escape') { if (pop != null) setPop(null); else if (iso) isolate(false); return }
      if (iso) return
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); goLook(cur + (e.key === 'ArrowLeft' ? -1 : 1)) }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [visible, pop, iso, cur, goLook, isolate])

  /* ---------- stash ---------- */
  const addPiece = (k: number) => {
    const p = LOOKS[cur].pieces[k]
    if (stash.has(lookKey(cur, k))) return
    stash.add([{ key: lookKey(cur, k), name: p.name.toUpperCase(), unit: p.price, qty: 1, lookKey: lookKey(cur, k) }])
  }
  const addAll = () => {
    const L = LOOKS[cur]
    const rest = L.pieces.map((p, k) => ({ p, k })).filter(({ k }) => !added[k])
    if (!rest.length) return
    const paid = L.pieces.reduce((a, p, k) => a + (added[k] ? p.price : 0), 0)
    const amount = Math.max(0, L.bundle - paid)
    const restSum = rest.reduce((a, r) => a + r.p.price, 0)
    let left = amount
    const lines = rest.map(({ p, k }, j) => {
      const unit = j === rest.length - 1 ? left : Math.round((p.price * amount) / restSum)
      left -= unit
      return { key: lookKey(cur, k), name: p.name.toUpperCase(), unit, qty: 1, lookKey: lookKey(cur, k) }
    })
    stash.add(lines)
    showBanner('Look secured', amount, true)
  }
  useEffect(() => {
    if (!Q.has('secured')) return
    const t = window.setTimeout(addAll, 900)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const viewPiece = (item: number) => { isolate(false); requestRackFocus(item) }

  const L = LOOKS[cur]
  const mw = (g.mh * 500) / 1200

  return (
    <Section id="lineup" className={`lineup${entered ? ' in' : ''}`} labelledBy="luTitle" ref={sec}>
      <div className={`scene${iso ? ' iso' : ''}${dragging ? ' dragging' : ''}`} ref={scene} onPointerDown={onPointerDown}
        onClick={e => { if (iso && pop != null && !(e.target as HTMLElement).closest('.popover,.pin,.model')) setPop(null) }}>
        <div className="bg-wrap"><div className="bg lineup-bg" /><div className="lineup-ov" /></div>
        <Ring g={g} iso={iso} active={visible} />
        <div className="models" role="listbox" aria-label="The lineup: six looks">
          {LOOKS.map((lk, i) => {
            const p = modelPose(g, i, rot, iso, !!lk.ghost)
            return (
              <button key={lk.name} className={`model${p.front ? ' front' : ''}${p.op < 0.15 ? ' off' : ''}`}
                role="option" aria-selected={p.front} tabIndex={p.front && !iso ? 0 : -1}
                aria-label={`Look ${pad2(i + 1)}: ${lk.name.toLowerCase()}, ${lk.tag}.${p.front ? ' Press Enter to isolate the look.' : ''}`}
                style={{
                  width: mw, height: g.mh, left: g.cx - mw / 2, top: g.feet - g.mh * 0.975, zIndex: p.zi, opacity: p.op,
                  transform: `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) scale(${p.sc.toFixed(3)})`,
                }}
                onClick={() => { if (drag.current.moved || iso) return; if (i === cur) isolate(true); else goLook(i) }}>
                <SmartImg file={`model-${i + 1}.webp`} fb="model" color={lk.color} alt="" loading="eager"
                  style={{ '--b': p.bright.toFixed(2), WebkitBoxReflect: stg && p.op > 0.15 ? `below ${(-0.05 * g.mh).toFixed(1)}px linear-gradient(transparent 80%, rgba(255,255,255,.2))` : undefined } as React.CSSProperties} />
              </button>
            )
          })}
        </div>
        <Isolate look={L} g={g} open={iso} pop={pop} added={added} reduced={reduced}
          onPin={k => setPop(p => (p === k ? null : k))} onHoverPin={k => setHl(k)} onView={viewPiece} onAdd={addPiece} />
        <header className="lu-head">
          <h2 className="sec-title" id="luTitle"><span className="num">02</span>{SITE.lineup.title}</h2>
          <p className="sec-sub">{SITE.lineup.sub}</p>
        </header>
        <div className="iso-head" aria-live="polite">
          <p className="ik">LOOK {pad2(cur + 1)}</p><h3>{L.name}</h3><p>{L.sub}</p>
        </div>
        <button className="iso-close" onClick={() => isolate(false)} aria-label="Back to the lineup" tabIndex={iso ? 0 : -1}><X aria-hidden="true" /></button>
        <p className="lu-hint">{SITE.lineup.hint}</p>
        <div className={`lu-controls${playing ? '' : ' paused'}`} style={{ '--int': `${AUTOPLAY_MS}ms` } as React.CSSProperties}>
          <button className="circ" onClick={() => goLook(cur - 1)} aria-label="Previous look"><ArrowLeft aria-hidden="true" /></button>
          <div className="segs" role="tablist" aria-label="Looks">
            {LOOKS.map((lk, i) => (
              <button key={i === cur ? `${i}-${runKey}` : i} role="tab" aria-selected={i === cur}
                className={`seg${i === cur ? ' on' : ''}${i === cur && playing && !iso && !reduced ? ' run' : ''}`}
                aria-label={`Look ${pad2(i + 1)} ${lk.name}`} onClick={() => goLook(i)}>
                <i />{pad2(i + 1)} {lk.name}
              </button>
            ))}
          </div>
          <button className="pause" onClick={() => { setPlaying(p => !p); lastStep.current = performance.now(); setRunKey(k => k + 1) }}
            aria-label={playing ? 'Pause auto-rotation' : 'Resume auto-rotation'} aria-pressed={!playing}>
            {playing ? <Pause aria-hidden="true" fill="currentColor" /> : <Play aria-hidden="true" fill="currentColor" />}
          </button>
          <button className="circ" onClick={() => goLook(cur + 1)} aria-label="Next look"><ArrowRight aria-hidden="true" /></button>
        </div>
      </div>
      <LookPanel look={cur} added={added} highlight={hl ?? pop} reduced={reduced} expanded={sheet}
        onToggleSheet={() => setSheet(v => !v)} onAdd={addPiece} onAddAll={addAll}
        onHoverRow={k => setHl(k)} onHold={h => { hold.current = h; lastStep.current = performance.now() }} />
    </Section>
  )
}
