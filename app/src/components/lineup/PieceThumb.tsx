import { ITEMS, itemImage } from '../../data/items'
import { THUMBS, type Piece } from '../../data/looks'
import { FB, SmartImg } from '../../lib/img'

/** Thumbnail of a look piece: real thumb → rack cut-out → drawn silhouette (no request for missing thumbs). */
export function PieceThumb({ p, eager = false }: { p: Piece; eager?: boolean }) {
  const kind = p.item != null ? ITEMS[p.item].kind : 'tee'
  const loading = eager ? 'eager' : 'lazy'
  if (THUMBS.has(p.slug)) {
    return <SmartImg file={`thumb-${p.slug}.webp`} fb="thumb" color={p.color} kind={kind} alt={p.name} alt2={p.item != null ? itemImage(p.item) : null} loading={loading} />
  }
  if (p.item != null) return <SmartImg file={itemImage(p.item)} fb="thumb" color={p.color} kind={kind} alt={p.name} className="th-cut" loading={loading} />
  return <img src={FB.thumb(p.color, kind)} alt={p.name} className="is-fb" />
}
