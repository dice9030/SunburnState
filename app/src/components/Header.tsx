import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Star, Trash2 } from 'lucide-react'
import { SITE } from '../data/site'
import { useStash } from '../context/StashContext'
import { useActiveSection } from '../hooks/useActiveSection'
import { usd } from '../lib/util'
import { MoneyRoller } from './MoneyRoller'

const IDS = SITE.nav.map(n => n.id)

export function Logo({ small = false }: { small?: boolean }) {
  return (
    <>
      <span className="lg-s">{SITE.brand.script}</span>
      {!small && <span className="lg-st">{SITE.brand.state}</span>}
    </>
  )
}

function Stars({ n }: { n: number }) {
  return (
    <div className="stars" role="img" aria-label={`Wanted level ${n} of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} className={`star${i < n ? ' on' : ''}`} style={{ animationDelay: `${i * 0.09}s` }} aria-hidden="true" strokeWidth={2} />
      ))}
    </div>
  )
}

function StashPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { entries, money, remove, clear } = useStash()
  const card = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement
      if (!card.current?.contains(t) && !t.closest('#stashBtn')) onClose()
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    card.current?.focus({ preventScroll: true })
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open, onClose])
  return (
    <div className={`ovl stash-pop${open ? ' open' : ''}`} id="stashPop">
      <div className="stage">
        <div className="stash-card" role="dialog" aria-label="Your stash" aria-hidden={!open} ref={card} tabIndex={-1}>
          <h4>YOUR STASH</h4>
          <ul>
            {entries.length === 0 && <li className="empty">Nothing stashed yet. The rack is waiting.</li>}
            {entries.map(e => (
              <li key={e.key}>
                <span>{e.name}{e.color ? ` (${e.color})` : ''}{e.qty > 1 ? ` ×${e.qty}` : ''}{e.size ? ` · ${e.size}` : ''}</span>
                <span className="st-r">
                  {usd(e.unit * e.qty)}
                  <button className="st-x" onClick={() => remove(e.key)} aria-label={`Remove ${e.name}`} tabIndex={open ? 0 : -1}><Trash2 aria-hidden="true" /></button>
                </span>
              </li>
            ))}
          </ul>
          <div className="tot"><span>TOTAL</span><b>{usd(money)}</b></div>
          {entries.length > 0 && <button className="st-clear" onClick={clear} tabIndex={open ? 0 : -1}>DITCH EVERYTHING</button>}
          <p className="n">{SITE.demo.toUpperCase()}</p>
        </div>
      </div>
    </div>
  )
}

export function Header() {
  const { money, count, wanted } = useStash()
  const active = useActiveSection(IDS)
  const [solid, setSolid] = useState(false)
  const [menu, setMenu] = useState(false)
  const [stash, setStash] = useState(false)
  const badge = useRef<HTMLSpanElement>(null)
  const prevCount = useRef(count)

  useEffect(() => {
    const on = () => setSolid(window.scrollY > window.innerHeight * 0.55)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    if (count > prevCount.current && badge.current) {
      const b = badge.current
      b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse')
    }
    prevCount.current = count
  }, [count])
  useEffect(() => {
    if (!menu) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menu])

  return (
    <>
      <header className={`hud${solid ? ' solid' : ''}`} id="hud">
        <div className="stage">
          <a className="logo" href="#hero" aria-label="Sunburn State, back to top"><Logo /></a>
          <nav className="nav" aria-label="Sections">
            {SITE.nav.map(n => (
              <a key={n.id} href={`#${n.id}`} className={active === n.id ? 'on' : ''} aria-current={active === n.id ? 'true' : undefined}>
                <b>{n.num}</b>{n.label}
              </a>
            ))}
          </nav>
          <div className="hud-r">
            <Stars n={wanted} />
            <MoneyRoller value={money} />
            <button className="stash-btn" id="stashBtn" aria-expanded={stash} aria-controls="stashPop" onClick={() => setStash(v => !v)}>
              STASH <span className="badge" ref={badge}>{count}</span>
            </button>
            <button className="burger-btn" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} aria-controls="menuOvl" onClick={() => setMenu(v => !v)}>
              <i><span /><span /></i>
            </button>
          </div>
        </div>
      </header>

      <div className={`ovl menu-ovl${menu ? ' open' : ''}`} id="menuOvl" aria-hidden={!menu}>
        <div className="stage">
          <AnimatePresence>
            {menu && (
              <motion.nav className="menu-list" aria-label="Menu" initial="h" animate="v" exit="h"
                variants={{ v: { transition: { staggerChildren: 0.06 } }, h: {} }}>
                {SITE.nav.map(n => (
                  <motion.a key={n.id} href={`#${n.id}`} onClick={() => setMenu(false)} style={{ opacity: 1, transform: 'none' }}
                    variants={{ h: { opacity: 0, y: 16 }, v: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.2, 0.8, 0.2, 1] } } }}>
                    <b>{n.num}</b>{n.label}
                  </motion.a>
                ))}
              </motion.nav>
            )}
          </AnimatePresence>
          <p className="menu-foot">{SITE.hero.coords}<br />SEASON VI — THE GETAWAY COLLECTION</p>
        </div>
      </div>
      <StashPanel open={stash} onClose={() => setStash(false)} />
    </>
  )
}
