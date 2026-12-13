import type { Colorway } from '../../data/items'

/** Hanging clothing tags (cream, clipped corners, eyelet) to switch colourway. */
export function ColorTags({ colors, value, onChange }: { colors: Colorway[]; value: number; onChange: (i: number) => void }) {
  return (
    <div className="ctags" role="radiogroup" aria-label="Colourway">
      {colors.map((c, i) => (
        <button key={c.name} className="ctag" role="radio" aria-checked={i === value} aria-pressed={i === value}
          style={{ '--c': c.hex } as React.CSSProperties} onClick={() => onChange(i)}>
          {c.name}
        </button>
      ))}
    </div>
  )
}
