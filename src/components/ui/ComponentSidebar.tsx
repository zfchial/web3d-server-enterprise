import { ChevronLeft, ChevronRight, List } from 'lucide-react'
import { COMPONENTS, componentIndex } from '../../data'
import { useServerStore } from '../../store/useServerStore'
import { ComponentIcon } from './ComponentIcon'

/**
 * Daftar 9 komponen sebagai alternatif klik langsung pada model 3D.
 * - Desktop: panel kaca melayang di sisi kiri (bisa diciutkan)
 * - Mobile: deretan chip horizontal yang bisa digeser di bawah header
 */
export function ComponentSidebar() {
  const stage = useServerStore((s) => s.stage)
  const selectedId = useServerStore((s) => s.selectedId)
  const hoveredId = useServerStore((s) => s.hoveredId)
  const visitedIds = useServerStore((s) => s.visitedIds)
  const isSidebarOpen = useServerStore((s) => s.isSidebarOpen)
  const select = useServerStore((s) => s.select)
  const hover = useServerStore((s) => s.hover)
  const setSidebarOpen = useServerStore((s) => s.setSidebarOpen)

  if (stage !== 'exploring') return null

  const activeNum = selectedId ? componentIndex(selectedId) + 1 : 0

  return (
    <>
      {/* ==================== MOBILE: Horizontal Chip Strip ==================== */}
      <nav
        aria-label="Daftar Komponen Server"
        className="pointer-events-auto fixed inset-x-0 top-16 z-20 flex gap-2 overflow-x-auto px-4 py-1 scrollbar-none md:hidden"
      >
        {COMPONENTS.map((comp) => {
          const active = selectedId === comp.id
          const visited = visitedIds.includes(comp.id)
          return (
            <button
              key={comp.id}
              type="button"
              onClick={() => select(comp.id, 'list')}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 font-label text-xs transition-colors duration-150 ${
                active
                  ? 'border-primary bg-secondary-container text-primary'
                  : 'glass text-on-surface-variant hover:border-primary hover:text-on-surface'
              }`}
            >
              <ComponentIcon name={comp.icon} className="h-3.5 w-3.5" />
              <span>{comp.name}</span>
              {visited && !active && (
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-accent" aria-hidden="true" />
              )}
            </button>
          )
        })}
      </nav>

      {/* ==================== DESKTOP: Left Glass Sidebar ==================== */}
      <div className="pointer-events-none fixed top-20 left-6 z-20 hidden max-h-[calc(100vh-11rem)] items-start gap-2 md:flex">
        {isSidebarOpen ? (
          <aside
            aria-label="Daftar Komponen Server"
            className="pointer-events-auto glass flex w-64 max-h-[calc(100vh-11rem)] flex-col gap-1.5 overflow-y-auto rounded-lg p-3.5 animate-surface-in"
          >
            <div className="flex items-center justify-between px-1.5 pb-1.5">
              <div className="flex items-center gap-2">
                <span className="font-label text-label-sm tracking-wider text-on-surface-variant uppercase">
                  Komponen ({COMPONENTS.length})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-primary tabular-nums">
                  {activeNum} / {COMPONENTS.length}
                </span>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Sembunyikan daftar komponen"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-sm text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>
            </div>

            {COMPONENTS.map((comp) => {
              const active = selectedId === comp.id
              const hovered = hoveredId === comp.id
              const visited = visitedIds.includes(comp.id)
              return (
                <button
                  key={comp.id}
                  type="button"
                  onClick={() => select(comp.id, 'list')}
                  onMouseEnter={() => hover(comp.id)}
                  onMouseLeave={() => hover(null)}
                  className={`flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-left transition-colors duration-150 ${
                    active
                      ? 'border-primary bg-secondary-container text-primary'
                      : hovered
                        ? 'border-primary/70 bg-surface-container-high text-on-surface'
                        : 'border-outline-variant/60 bg-surface-container-low/80 text-on-surface-variant hover:border-primary hover:text-on-surface'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <ComponentIcon name={comp.icon} className="h-4 w-4 shrink-0" />
                    <span className="truncate font-label text-label-lg">{comp.name}</span>
                  </span>
                  <span className="flex items-center gap-1.5 shrink-0">
                    {visited && !active && (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-cyan-accent"
                        title="Sudah dilihat"
                      />
                    )}
                    {active && <ChevronRight className="h-4 w-4" aria-hidden="true" />}
                  </span>
                </button>
              )
            })}
          </aside>
        ) : (
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="pointer-events-auto glass inline-flex items-center gap-2 rounded-md px-3.5 py-2.5 font-label text-label-sm text-on-surface transition-colors hover:border-primary"
          >
            <List className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Komponen ({COMPONENTS.length})</span>
          </button>
        )}
      </div>
    </>
  )
}
