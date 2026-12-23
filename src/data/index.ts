import componentsJson from './serverComponents.json'
import siteConfigJson from './siteConfig.json'

export type Vec3 = [number, number, number]

export interface ComponentSpec {
  label: string
  value: string
}

export interface ComponentModel3D {
  glbNode: string
  center: Vec3
  explodedOffset: Vec3
  cameraDirection: Vec3
  cameraDistance: number
  labelOffset: Vec3
}

export type ComponentId =
  | 'cpu'
  | 'ram'
  | 'storage'
  | 'raid'
  | 'motherboard'
  | 'psu'
  | 'fans'
  | 'nic'
  | 'gpu'

export interface ServerComponent {
  id: ComponentId
  name: string
  fullName: string
  category: string
  icon: string
  optional: boolean
  summary: string
  specs: ComponentSpec[]
  salesPitch: string
  benefit: string
  model3d: ComponentModel3D
}

export interface SiteConfig {
  brand: { company: string; product: string; productType: string; tagline: string }
  hero: {
    eyebrow: string
    headline: string
    subheadline: string
    primaryCta: string
    secondaryCta: string
  }
  contact: {
    whatsappNumber: string
    whatsappMessage: string
    salesEmail: string
    quoteEndpoint: string
  }
  model: {
    mode: 'procedural' | 'glb'
    glbUrl: string
    dracoDecoderPath: string
    glbCoverNode: string
  }
  analytics: { endpoint: string; debug: boolean }
}

export const COMPONENTS = componentsJson.components as ServerComponent[]
export const SITE = siteConfigJson as SiteConfig

const byId = new Map(COMPONENTS.map((c) => [c.id, c]))

export function getComponent(id: ComponentId | null | undefined): ServerComponent | undefined {
  return id ? byId.get(id) : undefined
}

export function componentIndex(id: ComponentId): number {
  return COMPONENTS.findIndex((c) => c.id === id)
}

export function adjacentComponent(id: ComponentId, step: 1 | -1): ComponentId {
  const i = componentIndex(id)
  const n = COMPONENTS.length
  return COMPONENTS[(i + step + n) % n].id
}

/** Link WhatsApp siap pakai, opsional menyebut komponen yang diminati. */
export function whatsappLink(extra?: string): string {
  const text = extra ? `${SITE.contact.whatsappMessage}\n\n${extra}` : SITE.contact.whatsappMessage
  return `https://wa.me/${SITE.contact.whatsappNumber}?text=${encodeURIComponent(text)}`
}
