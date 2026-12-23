import { useEffect, useRef } from 'react'
import { OrbitControls } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import gsap from 'gsap'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { getComponent } from '../../data'
import { useServerStore } from '../../store/useServerStore'
import { SERVER_SLIDE_Z } from './ProceduralServer2U'

/**
 * Mengatur kontrol orbit dan animasi transisi kamera mulus menggunakan GSAP:
 * - Landing: sudut hero menampilkan server di dalam rack
 * - Exploring: sudut inspeksi 3/4 di atas server yang keluar dari rack
 * - Komponen terpilih: zoom mendekat ke komponen sesuai serverComponents.json
 * - Reset tampilan: kembali ke sudut eksplorasi default
 */
export function CameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null)
  const { camera, size } = useThree()

  const stage = useServerStore((s) => s.stage)
  const selectedId = useServerStore((s) => s.selectedId)
  const isExploded = useServerStore((s) => s.isExploded)
  const resetToken = useServerStore((s) => s.resetToken)

  const isMobile = size.width < 768

  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return

    let pos: [number, number, number]
    let target: [number, number, number]

    if (stage === 'landing') {
      // Di desktop, geser target sedikit ke kiri sehingga model tampak di kanan teks hero
      pos = isMobile ? [4.6, 2.2, 9.6] : [4.4, 2.1, 8.6]
      target = isMobile ? [0, -0.3, 0.2] : [-1.5, -0.1, 0.2]
    } else if (selectedId) {
      const comp = getComponent(selectedId)
      if (comp) {
        const [cx, cy, cz] = comp.model3d.center
        const [ox, oy, oz] = isExploded ? comp.model3d.explodedOffset : [0, 0, 0]
        const tx = cx + ox
        const ty = cy + oy
        const tz = SERVER_SLIDE_Z + cz + oz

        const dir = new THREE.Vector3(...comp.model3d.cameraDirection).normalize()
        const dist = comp.model3d.cameraDistance * (isMobile ? 1.25 : 1)
        pos = [tx + dir.x * dist, ty + dir.y * dist, tz + dir.z * dist]
        target = [tx, ty, tz]
      } else {
        pos = isMobile ? [6.4, 6.4, 10.6] : [5.8, 5.2, 9.6]
        target = [0, 0.1, SERVER_SLIDE_Z]
      }
    } else {
      pos = isMobile
        ? isExploded
          ? [7.8, 7.2, 12.2]
          : [6.4, 5.8, 10.6]
        : isExploded
          ? [6.9, 6.2, 10.8]
          : [5.6, 4.9, 9.2]
      target = [0, isExploded ? 0.35 : 0.05, SERVER_SLIDE_Z]
    }

    gsap.killTweensOf(camera.position)
    gsap.killTweensOf(controls.target)

    gsap.to(camera.position, {
      x: pos[0],
      y: pos[1],
      z: pos[2],
      duration: 1.0,
      ease: 'power3.inOut',
    })

    gsap.to(controls.target, {
      x: target[0],
      y: target[1],
      z: target[2],
      duration: 1.0,
      ease: 'power3.inOut',
      onUpdate: () => controls.update(),
    })
  }, [stage, selectedId, isExploded, resetToken, isMobile, camera])

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enablePan={stage === 'exploring'}
      minDistance={2.6}
      maxDistance={18}
      minPolarAngle={0.2}
      maxPolarAngle={Math.PI / 2 - 0.06}
    />
  )
}
