import { ArrowLeft } from 'lucide-react'
import { COMPONENTS, SITE } from '../../data'
import { useServerStore } from '../../store/useServerStore'

export function HeaderBar() {
  const stage = useServerStore((s) => s.stage)
  const visitedCount = useServerStore((s) => s.visitedIds.length)
  const backToLanding = useServerStore((s) => s.backToLanding)

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-between px-4 py-3 md:px-6 md:py-4">
      <div className="pointer-events-auto flex items-center gap-2 md:gap-3">
        {stage === 'exploring' && (
          <button
            type="button"
            onClick={backToLanding}
            aria-label="Kembali ke tampilan rack"
            className="glass inline-flex h-10 w-10 items-center justify-center rounded-md text-on-surface-variant transition-colors duration-150 hover:border-primary hover:text-on-surface"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
        )}

        <div className="glass flex items-center gap-2.5 rounded-md px-3.5 py-2">
          <span className="font-headline text-sm font-semibold tracking-wide text-on-surface uppercase md:text-title-md">
            {SITE.brand.company}
          </span>
          <span className="text-outline-variant" aria-hidden="true">
            /
          </span>
          <span className="font-mono text-xs text-primary md:text-mono-md">{SITE.brand.product}</span>
        </div>
      </div>

      <div className="pointer-events-auto flex items-center gap-2">
        {stage === 'exploring' && (
          <span className="glass hidden items-center gap-2 rounded-full px-3 py-1.5 font-mono text-xs text-on-surface-variant tabular-nums sm:inline-flex">
            <span>Dieksplorasi</span>
            <strong className="text-primary">
              {visitedCount}/{COMPONENTS.length}
            </strong>
          </span>
        )}
        <span className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-label text-label-sm text-on-surface">
          <span
            className="h-2 w-2 rounded-full bg-status-online text-status-online animate-led"
            aria-hidden="true"
          />
          <span>{stage === 'landing' ? 'Online' : 'Mode Jelajah 3D'}</span>
        </span>
      </div>
    </header>
  )
}
