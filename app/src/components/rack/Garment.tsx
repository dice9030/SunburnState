import { memo, useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { itemImage, type Item } from '../../data/items'
import { SmartImg } from '../../lib/img'
import { usd } from '../../lib/util'
import { Hook } from './Rail'
import type { GarmentPose, RackGeom } from './geometry'

interface Props {
  item: Item
  index: number
  g: RackGeom
  pose: GarmentPose
  flip: number
  dragging: boolean
  color: number
  focused: boolean
  onEnter: (i: number, e: PointerEvent) => void
  onActivate: (i: number) => void
  onKey: (i: number, e: KeyboardEvent) => void
  onFocusEl: (i: number) => void
}

/** A piece hanging from its own hook. Front/back faces live in a 3D flip container (drag to turn). */
export const Garment = memo(function Garment({ item, index, g, pose, flip, dragging, color, focused, onEnter, onActivate, onKey, onFocusEl }: Props) {
  const flashRef = useRef<HTMLDivElement>(null)
  const firstColor = useRef(color)
  // colourway change: short hue flash on top of the cross-fade
  useEffect(() => {
    if (color === firstColor.current) return
    firstColor.current = color
    flashRef.current?.querySelectorAll('img.cw').forEach(im => {
      im.classList.remove('flash'); void (im as HTMLElement).offsetWidth; im.classList.add('flash')
    })
  }, [color])

  // only the piece being handled needs the 3D flip, the back face and every colourway layer
  const full = focused || dragging || flip % 360 !== 0
  const faces = (back: boolean) => {
    if (item.colors) {
      return item.colors.map((c, ci) => ({ c, ci })).filter(({ ci }) => full || ci === color).map(({ c, ci }) => (
        <SmartImg key={c.name} file={c.img} color={c.hex} kind={item.kind} loading="eager"
          alt={back ? '' : `${item.name.toLowerCase()} in ${c.name.toLowerCase()}`}
          alt2={ci ? item.colors![0].img : null} altCls={c.hue}
          className={`cw${ci === color ? ' on' : ''}${back ? ' mirror' : ''}`} />
      ))
    }
    if (back && item.back) {
      return <SmartImg file={item.back} color={item.color} kind={item.kind} loading="eager" alt="" alt2={itemImage(index)} altCls="mirror" className="cw on" />
    }
    return <SmartImg file={itemImage(index)} color={item.color} kind={item.kind} loading="eager" alt={back ? '' : item.name.toLowerCase()} className={`cw on${back ? ' mirror' : ''}`} />
  }

  return (
    <div
      className={`garment${pose.dim ? ' dim' : ''}${dragging ? ' dragging' : ''}${full ? '' : ' flat'}`}
      data-i={index}
      role="listitem"
      tabIndex={0}
      aria-label={`${item.name}, ${usd(item.price)}.${focused ? ' Drag or use the toggle to see the back.' : ' Press Enter to try it on.'}`}
      style={{
        width: g.cw, height: g.hook + g.ch, zIndex: pose.zi,
        transform: `translate(${(pose.x - g.cw / 2).toFixed(1)}px,${pose.top.toFixed(1)}px) perspective(${g.persp}px) rotateY(${pose.rot}deg) scale(${pose.sc})`,
      }}
      onPointerEnter={e => onEnter(index, e)}
      onClick={() => onActivate(index)}
      onKeyDown={e => onKey(index, e)}
      onFocus={() => onFocusEl(index)}
    >
      <Hook size={g.hook} />
      <div className="g-flip" ref={flashRef} style={{ top: g.hook - g.ch * 0.04, height: g.ch, bottom: "auto", transform: `rotateY(${flip}deg)` }}>
        <div className="face front">{faces(false)}</div>
        {full && <div className="face back">{faces(true)}</div>}
      </div>
    </div>
  )
})
