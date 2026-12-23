import { useEffect, useState } from 'react'
import { useProgress } from '@react-three/drei'
import { SITE } from '../../data'

/**
 * Indikator loading awal yang memantau progres aset 3D (glTF/Draco/tekstur)
 * dan langsung hilang mulus begitu scene siap.
 */
export function LoadingScreen() {
  const { active, progress } = useProgress()
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    if (!active) {
      const t = window.setTimeout(() => setVisible(false), 380)
      return () => window.clearTimeout(t)
    }
  }, [active])

  if (!visible) return null

  const pct = active ? Math.round(progress) : 100

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-40 flex flex-col items-center justify-center bg-background transition-opacity duration-300 ${
        active ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      <div className="flex w-72 flex-col items-center gap-4 text-center">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-cyan-accent animate-led" />
          <span className="font-mono text-xs tracking-widest text-primary uppercase">
            {SITE.brand.product}
          </span>
        </div>

        <p className="font-headline text-title-md text-on-surface">
          Menyiapkan Model 3D Server...
        </p>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-container-high">
          <div
            className="h-full rounded-full bg-primary-container transition-all duration-200"
            style={{ width: `${Math.max(12, pct)}%` }}
          />
        </div>

        <span className="font-mono text-xs text-on-surface-variant tabular-nums">{pct}%</span>
      </div>
    </div>
  )
}
