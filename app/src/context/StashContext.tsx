import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

/** One line in the stash. `key` dedupes (same piece, colour and size → qty grows). */
export interface StashEntry {
  key: string
  name: string
  unit: number
  qty: number
  size?: string
  color?: string
  /** look pieces: `look-<look>-<piece>` */
  lookKey?: string
}
interface StashApi {
  entries: StashEntry[]
  money: number
  count: number
  wanted: number
  /** adds lines; returns the amount added */
  add: (lines: StashEntry[]) => number
  remove: (key: string) => void
  clear: () => void
  has: (key: string) => boolean
}

const KEY = 'sunburn-stash-v1'
const Ctx = createContext<StashApi | null>(null)

function load(): StashEntry[] {
  try {
    const raw = localStorage.getItem(KEY)
    const v = raw ? JSON.parse(raw) : []
    return Array.isArray(v) ? v.filter(e => e && typeof e.key === 'string' && typeof e.unit === 'number') : []
  } catch { return [] }
}

export function StashProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<StashEntry[]>(load)
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(entries)) } catch { /* private mode: keep in memory */ }
  }, [entries])

  const add = useCallback((lines: StashEntry[]) => {
    setEntries(prev => {
      const next = [...prev]
      lines.forEach(l => {
        const i = next.findIndex(e => e.key === l.key)
        if (i >= 0) next[i] = { ...next[i], qty: next[i].qty + l.qty }
        else next.push(l)
      })
      return next
    })
    return lines.reduce((a, l) => a + l.unit * l.qty, 0)
  }, [])
  const remove = useCallback((key: string) => setEntries(p => p.filter(e => e.key !== key)), [])
  const clear = useCallback(() => setEntries([]), [])

  const api = useMemo<StashApi>(() => {
    const money = entries.reduce((a, e) => a + e.unit * e.qty, 0)
    const count = entries.reduce((a, e) => a + e.qty, 0)
    const keys = new Set(entries.map(e => e.key))
    return { entries, money, count, wanted: Math.min(5, count), add, remove, clear, has: k => keys.has(k) }
  }, [entries, add, remove, clear])
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export function useStash() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useStash outside StashProvider')
  return v
}
