import { Box, Cpu, Rotate3d } from 'lucide-react'
import { COMPONENTS, SITE } from '../../data'
import { useServerStore } from '../../store/useServerStore'

export function LandingOverlay() {
  const stage = useServerStore((s) => s.stage)
  const explore = useServerStore((s) => s.explore)
  const openQuote = useServerStore((s) => s.openQuote)

  if (stage !== 'landing') return null

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between px-5 pt-20 pb-6 md:px-10 md:pt-24 md:pb-8 animate-fade-in">
      {/* Gradien tipis di sisi kiri agar teks tetap sangat terbaca di atas 3D */}
      <div
        className="pointer-events-none fixed inset-y-0 left-0 w-full bg-gradient-to-r from-background/90 via-background/55 to-transparent md:w-3/5"
        aria-hidden="true"
      />

      <main className="relative z-10 my-auto max-w-xl">
        <div className="flex flex-col gap-4 md:gap-5">
          <span className="font-mono text-xs tracking-wider text-cyan-accent uppercase md:text-mono-md">
            {SITE.hero.eyebrow} • Generasi Terbaru
          </span>

          <h1 className="font-headline text-display-lg-mobile text-on-surface text-balance md:text-display-lg">
            {SITE.hero.headline}
          </h1>

          <p className="max-w-prose font-body text-body-md text-on-surface-variant text-pretty md:text-body-lg">
            {SITE.hero.subheadline}
          </p>

          <div className="pointer-events-auto flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={explore}
              className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-md bg-primary-container px-6 py-3 font-label text-label-lg text-on-primary-container transition-colors duration-150 hover:bg-primary hover:text-on-primary"
            >
              <Box className="h-5 w-5" aria-hidden="true" />
              <span>{SITE.hero.primaryCta}</span>
            </button>

            <button
              type="button"
              onClick={() => openQuote()}
              className="glass inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md px-6 py-3 font-label text-label-lg text-on-surface transition-colors duration-150 hover:border-primary hover:bg-surface-container-high"
            >
              <span>{SITE.hero.secondaryCta}</span>
            </button>
          </div>
        </div>
      </main>

      <footer className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 md:gap-6">
          <span className="inline-flex items-center gap-2 font-label text-label-sm text-on-surface-variant">
            <Rotate3d className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Viewport 3D Interaktif</span>
          </span>
          <span className="inline-flex items-center gap-2 font-label text-label-sm text-on-surface-variant">
            <Cpu className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>{COMPONENTS.length} Komponen Dapat Diklik</span>
          </span>
        </div>
        <span className="font-mono text-xs text-outline">NC-RCE2000-ID</span>
      </footer>
    </div>
  )
}
