import { ChevronLeft, ChevronRight, MessageCircle, X } from 'lucide-react'
import { COMPONENTS, adjacentComponent, componentIndex, getComponent, whatsappLink } from '../../data'
import { useServerStore } from '../../store/useServerStore'
import { track } from '../../utils/analytics'
import { ComponentIcon } from './ComponentIcon'

/**
 * Panel informasi komponen terpilih:
 * - Desktop: kartu melayang di sisi kanan (mengikuti Stitch ModeJelajah.html)
 * - Mobile: Bottom Sheet muncul dari bawah layar (mengikuti Stitch MobileJelajah.html)
 */
export function ComponentInfoPanel() {
  const stage = useServerStore((s) => s.stage)
  const selectedId = useServerStore((s) => s.selectedId)
  const select = useServerStore((s) => s.select)
  const openQuote = useServerStore((s) => s.openQuote)

  const comp = getComponent(selectedId)
  if (stage !== 'exploring' || !comp) return null

  const idx = componentIndex(comp.id) + 1
  const prevId = adjacentComponent(comp.id, -1)
  const nextId = adjacentComponent(comp.id, 1)
  const waHref = whatsappLink(`Saya ingin bertanya lebih lanjut mengenai komponen: ${comp.name} (${comp.fullName}).`)

  return (
    <>
      {/* ==================== DESKTOP: Right Floating Panel ==================== */}
      <article
        aria-label={`Detail Komponen ${comp.name}`}
        className="pointer-events-auto glass fixed top-20 right-6 z-20 hidden w-[360px] max-h-[calc(100vh-11rem)] flex-col gap-4 overflow-y-auto rounded-lg p-5 md:flex animate-surface-in"
      >
        <header className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm tracking-wider text-cyan-accent uppercase">
              Komponen Terpilih • {String(idx).padStart(2, '0')} / {String(COMPONENTS.length).padStart(2, '0')}
            </span>
            <h2 className="font-headline text-headline-md text-on-surface">{comp.name}</h2>
            <p className="font-mono text-mono-md text-primary">{comp.fullName}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-DEFAULT bg-surface-container-high text-primary">
              <ComponentIcon name={comp.icon} className="h-5 w-5" />
            </span>
            <button
              type="button"
              onClick={() => select(null)}
              aria-label="Tutup panel info"
              className="inline-flex h-9 w-9 items-center justify-center rounded-DEFAULT border border-outline-variant bg-surface-container-high text-on-surface-variant transition-colors hover:border-primary hover:text-on-surface"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Pesan jualan / nilai bisnis */}
        <div className="rounded-DEFAULT border border-primary/40 bg-secondary-container/70 px-3.5 py-2.5">
          <p className="font-body text-body-md font-semibold text-primary">“{comp.salesPitch}”</p>
          <p className="mt-1 font-body text-xs text-on-surface-variant">{comp.benefit}</p>
        </div>

        {/* Tabel spesifikasi teknis */}
        <div className="flex flex-col gap-2 rounded-DEFAULT border border-outline-variant bg-surface-container-low p-3.5">
          {comp.specs.map((spec, i) => (
            <div
              key={spec.label}
              className={`flex items-baseline justify-between gap-3 ${
                i < comp.specs.length - 1 ? 'border-b border-outline-variant/70 pb-2' : ''
              }`}
            >
              <span className="font-label text-label-sm text-on-surface-variant shrink-0">
                {spec.label}
              </span>
              <span className="text-right font-mono text-mono-md text-on-surface tabular-nums">
                {spec.value}
              </span>
            </div>
          ))}
        </div>

        <footer className="flex flex-col gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => openQuote([comp.id])}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-primary-container px-4 py-2.5 font-label text-label-lg text-on-primary-container transition-colors duration-150 hover:bg-primary hover:text-on-primary"
          >
            Tanyakan Komponen Ini
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => select(prevId, 'nav')}
              className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-md border border-outline-variant bg-surface-container-high px-3 py-2 font-label text-label-sm text-on-surface-variant transition-colors hover:border-primary hover:text-on-surface"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Sebelumnya</span>
            </button>
            <button
              type="button"
              onClick={() => select(nextId, 'nav')}
              className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-md border border-outline-variant bg-surface-container-high px-3 py-2 font-label text-label-sm text-on-surface transition-colors hover:border-primary hover:text-primary"
            >
              <span>Berikutnya</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </footer>
      </article>

      {/* ==================== MOBILE: Bottom Sheet ==================== */}
      <section
        aria-label={`Detail Komponen ${comp.name}`}
        className="pointer-events-auto fixed inset-x-0 bottom-0 z-30 flex max-h-[60vh] flex-col gap-3 overflow-y-auto rounded-t-xl border-t border-outline-variant bg-surface-container/95 p-4 pb-6 backdrop-blur-md md:hidden animate-sheet-in"
      >
        <div className="mx-auto h-1 w-10 rounded-full bg-outline-variant" aria-hidden="true" />

        <header className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-xs tracking-wider text-cyan-accent uppercase">
              Komponen • {idx} / {COMPONENTS.length}
            </span>
            <h2 className="font-headline text-headline-md text-on-surface">{comp.name}</h2>
            <p className="font-mono text-xs text-primary">{comp.fullName}</p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => select(prevId, 'nav')}
              aria-label="Komponen sebelumnya"
              className="inline-flex h-9 w-9 items-center justify-center rounded-DEFAULT border border-outline-variant bg-surface-container-high text-on-surface"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => select(nextId, 'nav')}
              aria-label="Komponen berikutnya"
              className="inline-flex h-9 w-9 items-center justify-center rounded-DEFAULT border border-outline-variant bg-surface-container-high text-on-surface"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => select(null)}
              aria-label="Tutup panel info"
              className="inline-flex h-9 w-9 items-center justify-center rounded-DEFAULT border border-outline-variant bg-surface-container-high text-on-surface-variant"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        <div className="rounded-DEFAULT border border-primary/40 bg-secondary-container/70 px-3 py-2">
          <p className="font-body text-body-md font-semibold text-primary">“{comp.salesPitch}”</p>
          <p className="mt-0.5 font-body text-xs text-on-surface-variant">{comp.benefit}</p>
        </div>

        <div className="flex flex-col gap-1.5 rounded-DEFAULT border border-outline-variant bg-surface-container-low p-3">
          {comp.specs.map((spec, i) => (
            <div
              key={spec.label}
              className={`flex items-baseline justify-between gap-2 ${
                i < comp.specs.length - 1 ? 'border-b border-outline-variant/60 pb-1.5' : ''
              }`}
            >
              <span className="font-label text-xs text-on-surface-variant">{spec.label}</span>
              <span className="text-right font-mono text-xs text-on-surface tabular-nums">
                {spec.value}
              </span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1">
          <button
            type="button"
            onClick={() => openQuote([comp.id])}
            className="col-span-2 inline-flex min-h-[44px] items-center justify-center rounded-md bg-primary-container px-3 py-2 font-label text-label-lg text-on-primary-container"
          >
            Tanyakan Komponen Ini
          </button>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track('whatsapp_click', { source: 'mobile_sheet', component: comp.id })}
            className="col-span-1 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md bg-whatsapp px-3 py-2 font-label text-label-lg text-on-whatsapp"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>WA</span>
          </a>
        </div>
      </section>
    </>
  )
}
