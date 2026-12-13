import { forwardRef, useEffect, useImperativeHandle, useRef, type ReactNode } from 'react'
import { useStage } from '../context/StageContext'

interface Props {
  id: string
  className: string
  labelledBy: string
  /** layers rendered outside the scaled stage (full-bleed backgrounds, marquee…) */
  outside?: ReactNode
  after?: ReactNode
  stageRef?: React.Ref<HTMLDivElement>
  children: ReactNode
}

/** A full-bleed section whose content lives on a scaled "stage" (see StageContext).
 *  The section height follows the stage height × scale, so CSS transforms never break the flow. */
export const Section = forwardRef<HTMLElement, Props>(function Section({ id, className, labelledBy, outside, after, stageRef, children }, ref) {
  const sec = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => sec.current as HTMLElement)
  useImperativeHandle(stageRef, () => stage.current as HTMLDivElement)
  const { s } = useStage()
  useEffect(() => {
    const st = stage.current, se = sec.current
    if (!st || !se) return
    const size = () => { se.style.height = st.offsetHeight * s + 'px' }
    size()
    const ro = new ResizeObserver(size)
    ro.observe(st)
    return () => ro.disconnect()
  }, [s])
  return (
    <section id={id} ref={sec} className={`sec ${className}`} aria-labelledby={labelledBy}>
      {outside}
      <div className="stage" ref={stage}>{children}</div>
      {after}
    </section>
  )
})
