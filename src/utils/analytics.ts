import { SITE } from '../data'

export type AnalyticsEvent =
  | 'explore_server'
  | 'component_click'
  | 'exploded_view_toggle'
  | 'casing_toggle'
  | 'view_reset'
  | 'quote_open'
  | 'quote_form_submit'
  | 'whatsapp_click'
  | 'webgl_fallback'

export interface TrackedEvent {
  name: AnalyticsEvent
  params: Record<string, string | number | boolean>
  t: number
}

type GtagWindow = Window & {
  gtag?: (...args: unknown[]) => void
  dataLayer?: unknown[]
}

const sessionStart = Date.now()
const buffer: TrackedEvent[] = []
const clickedComponents = new Set<string>()

/**
 * Catat event analitik. Diteruskan ke gtag/dataLayer bila tersedia,
 * dan ke endpoint kustom (siteConfig.analytics.endpoint) via sendBeacon.
 */
export function track(name: AnalyticsEvent, params: TrackedEvent['params'] = {}): void {
  if (name === 'component_click' && typeof params.component === 'string') {
    clickedComponents.add(params.component)
    params = { ...params, unique_components: clickedComponents.size }
  }
  const evt: TrackedEvent = { name, params, t: Date.now() - sessionStart }
  buffer.push(evt)

  if (typeof window === 'undefined') return
  const w = window as GtagWindow
  if (typeof w.gtag === 'function') w.gtag('event', name, params)
  else if (Array.isArray(w.dataLayer)) w.dataLayer.push({ event: name, ...params })

  const endpoint = SITE.analytics.endpoint
  if (endpoint && typeof navigator !== 'undefined' && 'sendBeacon' in navigator) {
    navigator.sendBeacon(endpoint, JSON.stringify(evt))
  }
  if (SITE.analytics.debug) console.info('[analitik]', name, params)
}

/** Ringkasan sesi untuk memantau KPI PRD (>=3 komponen, durasi, konversi). */
export function sessionSummary() {
  return {
    durationSec: Math.round((Date.now() - sessionStart) / 1000),
    uniqueComponentsClicked: clickedComponents.size,
    reachedThreeComponents: clickedComponents.size >= 3,
    events: buffer.length,
    submittedQuote: buffer.some((e) => e.name === 'quote_form_submit'),
  }
}

export function getEventBuffer(): readonly TrackedEvent[] {
  return buffer
}

if (typeof window !== 'undefined') {
  ;(window as unknown as Record<string, unknown>).__analytics = { sessionSummary, getEventBuffer }
}
