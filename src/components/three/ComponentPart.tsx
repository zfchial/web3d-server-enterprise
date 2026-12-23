import { useEffect, useRef, type ReactNode } from 'react'
import { Html } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import gsap from 'gsap'
import * as THREE from 'three'
import { getComponent, type ComponentId } from '../../data'
import { useServerStore } from '../../store/useServerStore'

interface ComponentPartProps {
  id: ComponentId
  children: ReactNode
}

const HIGHLIGHT_EMISSIVE = new THREE.Color('#0ea5e9')
const SELECTED_EMISSIVE = new THREE.Color('#22d3ee')
const ZERO_EMISSIVE = new THREE.Color('#000000')

/**
 * Pembungkus interaktif untuk tiap komponen 3D:
 * - Animasi posisi exploded view via GSAP berdasarkan serverComponents.json
 * - Efek sorot (emissive glow) + label mengambang saat hover
 * - Klik/ketuk (dengan proteksi drag orbit) untuk zoom kamera & membuka Panel Info
 */
export function ComponentPart({ id, children }: ComponentPartProps) {
  const groupRef = useRef<THREE.Group>(null)
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null)
  const clonedMaterials = useRef<Map<THREE.Mesh, THREE.MeshStandardMaterial>>(new Map())

  const isExploded = useServerStore((s) => s.isExploded)
  const selectedId = useServerStore((s) => s.selectedId)
  const hoveredId = useServerStore((s) => s.hoveredId)
  const stage = useServerStore((s) => s.stage)
  const select = useServerStore((s) => s.select)
  const hover = useServerStore((s) => s.hover)

  const comp = getComponent(id)
  const isSelected = selectedId === id
  const isHovered = hoveredId === id

  // Animasi GSAP saat mode Exploded View berubah
  useEffect(() => {
    const grp = groupRef.current
    if (!grp || !comp) return
    const [ox, oy, oz] = isExploded ? comp.model3d.explodedOffset : [0, 0, 0]
    gsap.to(grp.position, {
      x: ox,
      y: oy,
      z: oz,
      duration: 0.78,
      ease: 'power3.inOut',
      overwrite: 'auto',
    })
  }, [isExploded, comp])

  // Efek sorot (emissive glow) saat hover atau terpilih
  useEffect(() => {
    const grp = groupRef.current
    if (!grp) return

    grp.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return
      const mat = obj.material
      if (!(mat instanceof THREE.MeshStandardMaterial)) return
      // Jangan timpa lampu LED yang memang toneMapped === false
      if (mat.toneMapped === false) return

      if (!clonedMaterials.current.has(obj)) {
        const cloned = mat.clone()
        cloned.userData.baseEmissive = cloned.emissive.clone()
        cloned.userData.baseEmissiveIntensity = cloned.emissiveIntensity
        obj.material = cloned
        clonedMaterials.current.set(obj, cloned)
      }

      const targetMat = clonedMaterials.current.get(obj)!
      if (isSelected) {
        targetMat.emissive.copy(SELECTED_EMISSIVE)
        targetMat.emissiveIntensity = 0.52
      } else if (isHovered) {
        targetMat.emissive.copy(HIGHLIGHT_EMISSIVE)
        targetMat.emissiveIntensity = 0.35
      } else {
        targetMat.emissive.copy((targetMat.userData.baseEmissive as THREE.Color) ?? ZERO_EMISSIVE)
        targetMat.emissiveIntensity = (targetMat.userData.baseEmissiveIntensity as number) ?? 0
      }
    })
  }, [isHovered, isSelected])

  // Cleanup material hasil clone saat unmount
  useEffect(() => {
    const map = clonedMaterials.current
    return () => {
      map.forEach((m) => m.dispose())
      map.clear()
    }
  }, [])

  // Ubah kursor saat hover di mode eksplorasi
  useEffect(() => {
    if (typeof document === 'undefined') return
    if (isHovered && stage === 'exploring') {
      document.body.style.cursor = 'pointer'
      return () => {
        document.body.style.cursor = 'auto'
      }
    }
  }, [isHovered, stage])

  if (!comp) return null

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    if (stage !== 'exploring') return
    e.stopPropagation()
    hover(id)
  }

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (hoveredId === id) hover(null)
  }

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (stage !== 'exploring') return
    e.stopPropagation()
    pointerDownPos.current = { x: e.clientX, y: e.clientY }
  }

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (stage !== 'exploring') return
    e.stopPropagation()
    const down = pointerDownPos.current
    if (down) {
      const dist = Math.hypot(e.clientX - down.x, e.clientY - down.y)
      if (dist > 6) return
    }
    select(id, '3d')
  }

  const [cx, cy, cz] = comp.model3d.center
  const [lx, ly, lz] = comp.model3d.labelOffset
  const showLabel = stage === 'exploring' && (isHovered || isSelected)

  return (
    <group
      ref={groupRef}
      name={comp.model3d.glbNode}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
    >
      {children}

      {showLabel && (
        <Html
          position={[cx + lx, cy + ly, cz + lz]}
          center
          distanceFactor={9}
          zIndexRange={[20, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className="whitespace-nowrap rounded-full bg-surface-container-highest/95 border border-cyan-accent px-3 py-1 shadow-lg flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-accent shrink-0" />
            <span className="font-label text-xs font-semibold text-on-surface">
              {comp.name}
            </span>
            <span className="font-mono text-[11px] text-primary hidden sm:inline">
              • {comp.fullName}
            </span>
          </div>
        </Html>
      )}
    </group>
  )
}
