import { create } from 'zustand'
import type { ComponentId } from '../data'
import { track } from '../utils/analytics'

export type Stage = 'landing' | 'exploring'

export interface ServerState {
  stage: Stage
  isCoverOpen: boolean
  isExploded: boolean
  selectedId: ComponentId | null
  hoveredId: ComponentId | null
  visitedIds: ComponentId[]
  isQuoteOpen: boolean
  quotePrefill: ComponentId[]
  /** Naik setiap kali tombol Reset Tampilan ditekan (dipantau CameraRig). */
  resetToken: number
  isSidebarOpen: boolean

  explore: () => void
  backToLanding: () => void
  toggleCover: () => void
  toggleExploded: () => void
  select: (id: ComponentId | null, source?: '3d' | 'list' | 'nav') => void
  hover: (id: ComponentId | null) => void
  resetView: () => void
  openQuote: (prefill?: ComponentId[]) => void
  closeQuote: () => void
  setSidebarOpen: (open: boolean) => void
}

const initial = {
  stage: 'landing' as Stage,
  isCoverOpen: false,
  isExploded: false,
  selectedId: null,
  hoveredId: null,
  visitedIds: [] as ComponentId[],
  isQuoteOpen: false,
  quotePrefill: [] as ComponentId[],
  resetToken: 0,
  isSidebarOpen: true,
}

export const useServerStore = create<ServerState>()((set, get) => ({
  ...initial,

  explore: () => {
    if (get().stage === 'exploring') return
    track('explore_server')
    set({ stage: 'exploring', isCoverOpen: true })
  },

  backToLanding: () =>
    set({ stage: 'landing', isCoverOpen: false, isExploded: false, selectedId: null, hoveredId: null }),

  toggleCover: () => {
    const open = !get().isCoverOpen
    track('casing_toggle', { open })
    // Menutup casing otomatis membatalkan exploded view.
    set(open ? { isCoverOpen: true } : { isCoverOpen: false, isExploded: false })
  },

  toggleExploded: () => {
    const exploded = !get().isExploded
    track('exploded_view_toggle', { exploded })
    // Exploded view membutuhkan casing terbuka.
    set(exploded ? { isExploded: true, isCoverOpen: true } : { isExploded: false })
  },

  select: (id, source = '3d') => {
    if (id === null) return set({ selectedId: null })
    const { visitedIds, stage } = get()
    track('component_click', { component: id, source })
    set({
      selectedId: id,
      stage: 'exploring',
      isCoverOpen: true,
      hoveredId: null,
      visitedIds: visitedIds.includes(id) ? visitedIds : [...visitedIds, id],
    })
    if (stage === 'landing') track('explore_server', { via: 'component' })
  },

  hover: (id) => {
    if (get().hoveredId !== id) set({ hoveredId: id })
  },

  resetView: () => {
    track('view_reset')
    set((s) => ({ selectedId: null, hoveredId: null, resetToken: s.resetToken + 1 }))
  },

  openQuote: (prefill) => {
    track('quote_open', { prefill: (prefill ?? []).join(',') })
    set((s) => ({ isQuoteOpen: true, quotePrefill: prefill ?? s.visitedIds }))
  },

  closeQuote: () => set({ isQuoteOpen: false }),

  setSidebarOpen: (open) => set({ isSidebarOpen: open }),
}))

/** Untuk pengujian. */
export function resetServerStore() {
  useServerStore.setState({ ...initial })
}
