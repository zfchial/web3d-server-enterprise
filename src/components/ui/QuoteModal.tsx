import { useEffect, useState, type FormEvent } from 'react'
import { CheckCircle2, Mail, MessageCircle, Phone, Send, X } from 'lucide-react'
import { COMPONENTS, SITE, whatsappLink, type ComponentId } from '../../data'
import { useServerStore } from '../../store/useServerStore'
import { track } from '../../utils/analytics'

export interface QuoteFormData {
  name: string
  company: string
  email: string
  phone: string
  units: number
  components: ComponentId[]
  notes: string
}

export function validateQuoteForm(data: QuoteFormData): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!data.name.trim()) errors.name = 'Nama lengkap wajib diisi.'
  if (!data.company.trim()) errors.company = 'Nama perusahaan wajib diisi.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    errors.email = 'Masukkan alamat email bisnis yang valid.'
  }
  if (data.phone.replace(/\D/g, '').length < 8) {
    errors.phone = 'Masukkan nomor telepon / WhatsApp yang valid.'
  }
  if (!Number.isFinite(data.units) || data.units < 1) {
    errors.units = 'Minimal 1 unit.'
  }
  return errors
}

/** Modal Form Penawaran berbahasa Indonesia sesuai desain Stitch FormPenawaran.html. */
export function QuoteModal() {
  const isOpen = useServerStore((s) => s.isQuoteOpen)
  const prefill = useServerStore((s) => s.quotePrefill)
  const closeQuote = useServerStore((s) => s.closeQuote)

  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [units, setUnits] = useState(1)
  const [selectedComponents, setSelectedComponents] = useState<ComponentId[]>([])
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (isOpen) {
      setSelectedComponents(prefill)
      setErrors({})
      setStatus('idle')
      setErrorMsg('')
    }
  }, [isOpen, prefill])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeQuote()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, closeQuote])

  if (!isOpen) return null

  const toggleComp = (id: ComponentId) => {
    setSelectedComponents((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    )
  }

  const chosenNames = COMPONENTS.filter((c) => selectedComponents.includes(c.id))
    .map((c) => c.name)
    .join(', ')

  const waSummary = [
    name && `Nama: ${name}`,
    company && `Perusahaan: ${company}`,
    `Estimasi unit: ${units}`,
    chosenNames && `Komponen diminati: ${chosenNames}`,
    notes && `Catatan: ${notes}`,
  ]
    .filter(Boolean)
    .join('\n')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const payload: QuoteFormData = {
      name,
      company,
      email,
      phone,
      units,
      components: selectedComponents,
      notes,
    }
    const nextErrors = validateQuoteForm(payload)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setStatus('submitting')
    setErrorMsg('')

    try {
      if (SITE.contact.quoteEndpoint) {
        const res = await fetch(SITE.contact.quoteEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            product: SITE.brand.product,
            ...payload,
            submittedAt: new Date().toISOString(),
          }),
        })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
      } else {
        // Simulasi singkat saat endpoint CRM/email belum dikonfigurasi
        await new Promise((r) => setTimeout(r, 450))
      }

      track('quote_form_submit', {
        units,
        components_count: selectedComponents.length,
        has_endpoint: Boolean(SITE.contact.quoteEndpoint),
      })
      setStatus('success')
    } catch {
      setStatus('error')
      setErrorMsg('Gagal mengirim ke server. Silakan coba lagi atau lanjutkan lewat WhatsApp / Email.')
    }
  }

  const mailtoHref = `mailto:${SITE.contact.salesEmail}?subject=${encodeURIComponent(
    `Permintaan Penawaran ${SITE.brand.product} - ${company || name}`
  )}&body=${encodeURIComponent(waSummary)}`

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-modal-title"
    >
      <div
        className="absolute inset-0 bg-scrim/75 backdrop-blur-sm"
        onClick={closeQuote}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col gap-5 overflow-y-auto rounded-xl border border-outline-variant bg-surface-container p-5 shadow-2xl md:p-7 animate-surface-in">
        <header className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-xs text-primary uppercase">
              {SITE.brand.company} • {SITE.brand.product}
            </span>
            <h2 id="quote-modal-title" className="font-headline text-headline-md text-on-surface md:text-headline-lg">
              Minta Penawaran Resmi
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Lengkapi detail kebutuhan Anda. Tim solusi enterprise kami akan mengirimkan estimasi
              harga dalam 1 hari kerja.
            </p>
          </div>
          <button
            type="button"
            onClick={closeQuote}
            aria-label="Tutup dialog"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-DEFAULT border border-outline-variant bg-surface-container-high text-on-surface-variant transition-colors hover:border-primary hover:text-on-surface"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {status === 'success' ? (
          <div className="flex flex-col items-center gap-4 rounded-lg border border-status-online/40 bg-surface-container-low p-6 text-center">
            <CheckCircle2 className="h-12 w-12 text-status-online" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <h3 className="font-headline text-headline-md text-on-surface">
                Permintaan Penawaran Diterima
              </h3>
              <p className="max-w-md font-body text-body-md text-on-surface-variant">
                Terima kasih, <strong className="text-on-surface">{name}</strong>. Tim sales{' '}
                {SITE.brand.company} akan menghubungi Anda melalui{' '}
                <span className="font-mono text-primary">{email}</span>.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <a
                href={whatsappLink(waSummary)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('whatsapp_click', { source: 'quote_success' })}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-whatsapp px-5 py-2.5 font-label text-label-lg text-on-whatsapp"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Lanjut Chat via WhatsApp</span>
              </a>
              {!SITE.contact.quoteEndpoint && (
                <a
                  href={mailtoHref}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-outline-variant bg-surface-container-high px-4 py-2.5 font-label text-label-lg text-on-surface hover:border-primary"
                >
                  <Mail className="h-4 w-4 text-primary" />
                  <span>Kirim Salinan Email</span>
                </a>
              )}
              <button
                type="button"
                onClick={closeQuote}
                className="inline-flex min-h-[44px] items-center rounded-md border border-outline-variant px-4 py-2.5 font-label text-label-lg text-on-surface-variant hover:border-primary hover:text-on-surface"
              >
                Kembali ke 3D
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Nama Lengkap *
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Budi Santoso"
                  className="w-full rounded-DEFAULT border border-outline-variant bg-surface-container-low px-3.5 py-2.5 text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
                />
                {errors.name && <span className="text-xs text-error">{errors.name}</span>}
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Perusahaan *
                </span>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="PT Nusantara Data Utama"
                  className="w-full rounded-DEFAULT border border-outline-variant bg-surface-container-low px-3.5 py-2.5 text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
                />
                {errors.company && <span className="text-xs text-error">{errors.company}</span>}
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Email Bisnis *
                </span>
                <div className="relative flex items-center">
                  <Mail className="pointer-events-none absolute left-3 h-4 w-4 text-outline" />
                  <input
                    type="email"
                    inputMode="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="budi@perusahaan.co.id"
                    className="w-full rounded-DEFAULT border border-outline-variant bg-surface-container-low py-2.5 pr-3 pl-9 text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
                  />
                </div>
                {errors.email && <span className="text-xs text-error">{errors.email}</span>}
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-on-surface-variant">
                  No. Telepon / WhatsApp *
                </span>
                <div className="relative flex items-center">
                  <Phone className="pointer-events-none absolute left-3 h-4 w-4 text-outline" />
                  <input
                    type="tel"
                    inputMode="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0812-3456-7890"
                    className="w-full rounded-DEFAULT border border-outline-variant bg-surface-container-low py-2.5 pr-3 pl-9 text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
                  />
                </div>
                {errors.phone && <span className="text-xs text-error">{errors.phone}</span>}
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Jumlah Unit
                </span>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={units}
                  onChange={(e) => setUnits(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded-DEFAULT border border-outline-variant bg-surface-container-low px-3.5 py-2.5 font-mono text-body-md text-on-surface tabular-nums focus:border-primary focus:outline-none"
                />
                {errors.units && <span className="text-xs text-error">{errors.units}</span>}
              </label>
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-label text-label-sm text-on-surface-variant">
                Komponen yang Diminati (opsional)
              </span>
              <div className="flex flex-wrap gap-2">
                {COMPONENTS.map((comp) => {
                  const active = selectedComponents.includes(comp.id)
                  return (
                    <button
                      key={comp.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleComp(comp.id)}
                      className={`rounded-full border px-3 py-1 font-label text-xs transition-colors duration-150 ${
                        active
                          ? 'border-primary bg-secondary-container text-primary'
                          : 'border-outline-variant bg-surface-container-low text-on-surface-variant hover:border-primary hover:text-on-surface'
                      }`}
                    >
                      {comp.name}
                    </button>
                  )
                })}
              </div>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">
                Catatan / Kebutuhan Beban Kerja
              </span>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Butuh untuk 40 VM produksi + storage NVMe 30 TB dan dukungan 24/7."
                className="w-full rounded-DEFAULT border border-outline-variant bg-surface-container-low px-3.5 py-2.5 text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
              />
            </label>

            {status === 'error' && (
              <p className="rounded-DEFAULT border border-error/50 bg-error-container/50 px-3.5 py-2 text-xs text-on-error-container">
                {errorMsg}
              </p>
            )}

            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
              <a
                href={whatsappLink(waSummary)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('whatsapp_click', { source: 'quote_modal' })}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-whatsapp px-5 py-2.5 font-label text-label-lg text-on-whatsapp transition-opacity hover:opacity-90"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Chat via WhatsApp</span>
              </a>

              <button
                type="submit"
                disabled={status === 'submitting'}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-primary-container px-6 py-2.5 font-label text-label-lg text-on-primary-container transition-colors hover:bg-primary hover:text-on-primary disabled:opacity-60"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{status === 'submitting' ? 'Mengirim...' : 'Kirim Permintaan'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
