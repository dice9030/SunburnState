import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useStage } from '../context/StageContext'
import { useUI } from '../context/UIContext'
import { HOLD, usd } from '../lib/util'

/** Full-width "Stashed" / "Look secured" band (only over the scene when it comes from the lineup on desktop). */
export function Banner() {
  const { banner, hideBanner } = useUI()
  const { stg } = useStage()
  useEffect(() => {
    if (!banner || HOLD) return
    const t = window.setTimeout(hideBanner, 2300)
    return () => window.clearTimeout(t)
  }, [banner, hideBanner])
  return createPortal(
    <div className="ovl fx" aria-live="assertive">
      <div className="stage">
        <div key={banner?.id} className={`band${banner ? ' show' : ''}`} style={{ width: banner?.scene && stg ? '73.5%' : '100%' }}>
          <div className="band-in">
            <p className="b-script">{banner?.text ?? 'Stashed'}</p>
            <p className="b-amt">+{usd(banner?.amount ?? 0)}</p>
            <p className="b-sub">STASHED · WANTED LEVEL RISING</p>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
