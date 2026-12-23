import { useState } from 'react'
import { AlertTriangle, MessageCircle } from 'lucide-react'
import { COMPONENTS, SITE, whatsappLink, type ComponentId } from '../../data'
import { useServerStore } from '../../store/useServerStore'
import { track } from '../../utils/analytics'
import { ComponentIcon } from './ComponentIcon'

/**
 * Tampilan fallback elegan bila WebGL tidak tersedia di perangkat/browser:
 * menampilkan ilustrasi visual server 2U + seluruh daftar 9 komponen interaktif
 * + tombol Minta Penawaran & WhatsApp.
 */
export function WebGLFallback() {
  const [selectedId, setSelectedId] = useState<ComponentId>('cpu')
  const openQuote = useServerStore((s) => s.openQuote)

  const selected = COMPONENTS.find((c) => c.id === selectedId) ?? COMPONENTS[0]

  return (
    <div className="min-h-screen w-full dc-grid-bg px-4 py-6 md:px-10 md:py-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="glass flex items-center gap-2.5 rounded-md px-4 py-2">
            <span className="font-headline text-title-md tracking-wide text-on-surface uppercase">
              {SITE.brand.company}
            </span>
            <span className="text-outline-variant">/</span>
            <span className="font-mono text-mono-md text-primary">{SITE.brand.product}</span>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-tertiary/40 bg-surface-container px-3.5 py-1.5 font-label text-xs text-tertiary">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Mode Ringan (WebGL tidak tersedia)</span>
          </span>
        </header>

        {/* Ilustrasi server 2U berbasis vektor/CSS agar tetap informatif tanpa WebGL */}
        <section className="glass grid grid-cols-1 items-center gap-6 rounded-xl p-6 lg:grid-cols-12">
          <div className="flex flex-col gap-3 lg:col-span-6">
            <span className="font-mono text-xs tracking-wider text-cyan-accent uppercase">
              {SITE.hero.eyebrow}
            </span>
            <h1 className="font-headline text-headline-lg text-on-surface md:text-display-lg-mobile">
              {SITE.hero.headline}
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">{SITE.hero.subheadline}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => openQuote([selected.id])}
                className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-primary-container px-5 py-2.5 font-label text-label-lg text-on-primary-container hover:bg-primary hover:text-on-primary"
              >
                Minta Penawaran
              </button>
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('whatsapp_click', { source: 'fallback' })}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-whatsapp px-5 py-2.5 font-label text-label-lg text-on-whatsapp"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-lg border border-outline-variant bg-surface-container-low p-4">
              <div className="mb-3 flex items-center justify-between font-mono text-xs text-on-surface-variant">
                <span>DIAGRAM ARSITEKTUR 2U — {SITE.brand.product}</span>
                <span className="inline-flex items-center gap-1.5 text-status-online">
                  <span className="h-2 w-2 rounded-full bg-status-online" /> Online
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {COMPONENTS.map((comp) => {
                  const active = comp.id === selected.id
                  return (
                    <button
                      key={comp.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(comp.id)
                        track('component_click', { component: comp.id, source: 'fallback' })
                      }}
                      className={`flex flex-col items-start gap-1 rounded-md border p-3 text-left transition-colors ${
                        active
                          ? 'border-cyan-accent bg-secondary-container text-primary'
                          : 'border-outline-variant bg-surface-container text-on-surface-variant hover:border-primary hover:text-on-surface'
                      }`}
                    >
                      <ComponentIcon name={comp.icon} className="h-4 w-4" />
                      <span className="font-label text-xs font-semibold">{comp.name}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Detail komponen terpilih */}
        <section className="glass grid grid-cols-1 gap-6 rounded-xl p-6 md:grid-cols-12">
          <div className="flex flex-col gap-3 md:col-span-5">
            <span className="font-label text-xs tracking-wider text-cyan-accent uppercase">
              {selected.category}
            </span>
            <h2 className="font-headline text-headline-md text-on-surface">{selected.name}</h2>
            <p className="font-mono text-mono-md text-primary">{selected.fullName}</p>
            <div className="rounded-DEFAULT border border-primary/40 bg-secondary-container/70 p-3.5">
              <p className="font-body text-body-md font-semibold text-primary">
                “{selected.salesPitch}”
              </p>
              <p className="mt-1 font-body text-xs text-on-surface-variant">{selected.benefit}</p>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 md:col-span-7">
            <div className="flex flex-col gap-2 rounded-DEFAULT border border-outline-variant bg-surface-container-low p-4">
              {selected.specs.map((spec, i) => (
                <div
                  key={spec.label}
                  className={`flex items-baseline justify-between gap-4 ${
                    i < selected.specs.length - 1 ? 'border-b border-outline-variant/60 pb-2' : ''
                  }`}
                >
                  <span className="font-label text-label-sm text-on-surface-variant">
                    {spec.label}
                  </span>
                  <span className="text-right font-mono text-mono-md text-on-surface tabular-nums">
                    {spec.value}
                  </span>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => openQuote([selected.id])}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-primary-container px-4 py-2.5 font-label text-label-lg text-on-primary-container hover:bg-primary hover:text-on-primary"
            >
              Tanyakan Komponen Ini
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
