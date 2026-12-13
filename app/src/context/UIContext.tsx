import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { prefersReducedMotion } from '../lib/util'

export interface BannerState { id: number; text: string; amount: number; scene: boolean }
interface UIApi {
  reduced: boolean
  banner: BannerState | null
  showBanner: (text: string, amount: number, scene?: boolean) => void
  hideBanner: () => void
  /** ask the rack to open the focus view on an item (used by "View piece" in the lineup) */
  rackRequest: { i: number; n: number } | null
  requestRackFocus: (i: number) => void
}
const Ctx = createContext<UIApi | null>(null)

export function UIProvider({ children }: { children: ReactNode }) {
  const [reduced] = useState(prefersReducedMotion)
  const [banner, setBanner] = useState<BannerState | null>(null)
  const [rackRequest, setRackRequest] = useState<{ i: number; n: number } | null>(null)
  const showBanner = useCallback((text: string, amount: number, scene = false) => setBanner({ id: Date.now(), text, amount, scene }), [])
  const hideBanner = useCallback(() => setBanner(null), [])
  const requestRackFocus = useCallback((i: number) => setRackRequest(r => ({ i, n: (r?.n ?? 0) + 1 })), [])
  const api = useMemo(() => ({ reduced, banner, showBanner, hideBanner, rackRequest, requestRackFocus }),
    [reduced, banner, showBanner, hideBanner, rackRequest, requestRackFocus])
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export function useUI() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useUI outside UIProvider')
  return v
}
