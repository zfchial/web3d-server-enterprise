import { Layers, Maximize2, MessageCircle, Minimize2, RotateCcw } from 'lucide-react'
import { whatsappLink } from '../../data'
import { useServerStore } from '../../store/useServerStore'
import { track } from '../../utils/analytics'

/**
 * Toolbar kontrol bawah pada Mode Jelajah:
 * - Buka/Tutup Casing
 * - Exploded View
 * - Reset Tampilan
 * - Minta Penawaran + WhatsApp
 */
export function ControlToolbar() {
  const stage = useServerStore((s) => s.stage)
  const isCoverOpen = useServerStore((s) => s.isCoverOpen)
  const isExploded = useServerStore((s) => s.isExploded)
  const selectedId = useServerStore((s) => s.selectedId)
  const toggleCover = useServerStore((s) => s.toggleCover)
  const toggleExploded = useServerStore((s) => s.toggleExploded)
  const resetView = useServerStore((s) => s.resetView)
  const openQuote = useServerStore((s) => s.openQuote)

  if (stage !== 'exploring') return null

  return (
    <footer
      className={`pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-center px-3 pb-3 md:px-6 md:pb-5 ${
        selectedId ? 'hidden md:flex' : 'flex'
      }`}
    >
      <div className="pointer-events-auto glass flex flex-wrap items-center justify-center gap-2 rounded-lg px-3 py-2 md:px-4 md:py-2.5 animate-surface-in">
        <button
          type="button"
          aria-pressed={isCoverOpen}
          onClick={toggleCover}
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md border px-3 py-2 font-label text-xs transition-colors duration-150 md:text-label-lg ${
            isCoverOpen
              ? 'border-primary bg-secondary-container text-primary'
              : 'border-outline-variant bg-surface-container-high text-on-surface hover:border-primary'
          }`}
        >
          {isCoverOpen ? (
            <Minimize2 className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Maximize2 className="h-4 w-4 text-primary" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">{isCoverOpen ? 'Tutup Casing' : 'Buka Casing'}</span>
          <span className="sm:hidden">Casing</span>
        </button>

        <button
          type="button"
          aria-pressed={isExploded}
          onClick={toggleExploded}
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md border px-3 py-2 font-label text-xs transition-colors duration-150 md:text-label-lg ${
            isExploded
              ? 'border-primary bg-secondary-container text-primary'
              : 'border-outline-variant bg-surface-container-high text-on-surface hover:border-primary'
          }`}
        >
          <Layers className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Exploded View</span>
          <span className="sm:hidden">Exploded</span>
        </button>

        <button
          type="button"
          onClick={resetView}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-outline-variant bg-surface-container-high px-3 py-2 font-label text-xs text-on-surface-variant transition-colors duration-150 hover:border-primary hover:text-on-surface md:text-label-lg"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Reset Tampilan</span>
          <span className="sm:hidden">Reset</span>
        </button>

        <span className="mx-1 hidden h-6 w-px bg-outline-variant md:inline-block" aria-hidden="true" />

        <button
          type="button"
          onClick={() => openQuote()}
          className="inline-flex min-h-[40px] items-center justify-center rounded-md bg-primary-container px-4 py-2 font-label text-xs text-on-primary-container transition-colors duration-150 hover:bg-primary hover:text-on-primary md:px-5 md:text-label-lg"
        >
          Minta Penawaran
        </button>

        <a
          href={whatsappLink()}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track('whatsapp_click', { source: 'toolbar' })}
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md bg-whatsapp px-3.5 py-2 font-label text-xs text-on-whatsapp transition-opacity duration-150 hover:opacity-90 md:text-label-lg"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">WhatsApp</span>
          <span className="sm:hidden">WA</span>
        </a>
      </div>
    </footer>
  )
}
