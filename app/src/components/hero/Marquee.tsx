import { Fragment, useEffect, useRef } from 'react'
import { SITE } from '../../data/site'
import { useStage } from '../../context/StageContext'

/** Tilted gradient ribbon scrolling left at ~60px/s, seamless (two identical sequences). */
export function Marquee() {
  const track = useRef<HTMLDivElement>(null)
  const { s, vw } = useStage()
  useEffect(() => {
    const t = track.current; if (!t?.firstElementChild) return
    const w = t.firstElementChild.getBoundingClientRect().width
    t.style.setProperty('--mqd', w / (60 * Math.max(s, 0.8)) + 's')
  }, [s, vw])
  const seq = (
    <div className="mq-seq">
      {SITE.marquee.map((m, i) => (
        <Fragment key={i}>
          <span className={`mq-${m.k}`}>{m.t}</span>
          {i > 0 && <span className="mq-x">✦</span>}
        </Fragment>
      ))}
    </div>
  )
  return (
    <div className="marquee" aria-hidden="true">
      <div className="mq-track" ref={track}>{seq}{seq}</div>
    </div>
  )
}
