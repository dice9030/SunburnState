import type { RackGeom } from './geometry'

/** Pink-silver clothes rail: tube, two uprights, L-shaped feet and black castors. */
export function Rail({ g }: { g: RackGeom }) {
  const t = 6, y = g.railY, { x0, x1 } = g, fy = g.footY, fl = g.stg ? 34 : 18
  return (
    <svg className="rail-svg" viewBox={`0 0 ${g.w} ${g.h}`} aria-hidden="true">
      <defs>
        <linearGradient id="rH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff4f6" /><stop offset=".45" stopColor="#d7c1c4" /><stop offset="1" stopColor="#8f7b82" /></linearGradient>
        <linearGradient id="rV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#9a858c" /><stop offset=".4" stopColor="#f2e4e7" /><stop offset="1" stopColor="#a48f96" /></linearGradient>
      </defs>
      <g style={{ filter: 'drop-shadow(0 3px 4px rgba(20,0,30,.35))' }}>
        <rect x={x0 - t / 2} y={y} width={t} height={fy - y} fill="url(#rV)" />
        <rect x={x1 - t / 2} y={y} width={t} height={fy - y} fill="url(#rV)" />
        <rect x={x0 - 2} y={y - t / 2} width={x1 - x0 + 4} height={t} rx={3} fill="url(#rH)" />
        <circle cx={x0} cy={y} r={t * 0.72} fill="url(#rH)" /><circle cx={x1} cy={y} r={t * 0.72} fill="url(#rH)" />
        <path d={`M${x0 - fl} ${fy + 20} L${x0 + fl} ${fy - 4}`} stroke="url(#rV)" strokeWidth={t} strokeLinecap="round" />
        <path d={`M${x1 - fl} ${fy - 4} L${x1 + fl} ${fy + 20}`} stroke="url(#rV)" strokeWidth={t} strokeLinecap="round" />
        <circle cx={x0} cy={fy + 6} r={t * 0.62} fill="#d7c1c4" /><circle cx={x1} cy={fy + 6} r={t * 0.62} fill="#d7c1c4" />
      </g>
      <g fill="#141016">
        <circle cx={x0 - fl + 3} cy={fy + 25} r={5} /><circle cx={x0 + fl - 2} cy={fy + 2} r={4.4} />
        <circle cx={x1 - fl + 2} cy={fy + 2} r={4.4} /><circle cx={x1 + fl - 3} cy={fy + 25} r={5} />
      </g>
    </svg>
  )
}

export function Hook({ size }: { size: number }) {
  return (
    <svg className="hook" viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
      <path d="M20 31 V22 C20 17.5 14.5 15.5 14.5 10.5 C14.5 5.8 18 3.6 21.6 4 C25.4 4.5 27 8.2 25.4 11.4" fill="none" stroke="#efe9ee" strokeWidth="2.3" strokeLinecap="round" />
      <path d="M20 31 V22 C20 17.5 14.5 15.5 14.5 10.5" fill="none" stroke="#9c94a3" strokeWidth="1" strokeLinecap="round" transform="translate(.9 .4)" />
      <rect x="13.5" y="29" width="13" height="11" rx="2" fill="#a9583a" />
      <rect x="13.5" y="29" width="13" height="3" rx="1.5" fill="#d88a60" />
    </svg>
  )
}
