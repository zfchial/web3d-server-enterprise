import { useEffect, useMemo, useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import gsap from 'gsap'
import * as THREE from 'three'
import { COMPONENTS, SITE } from '../../data'
import { useServerStore } from '../../store/useServerStore'
import { ComponentPart } from './ComponentPart'
import { ProceduralServer2U, SERVER_SLIDE_Z } from './ProceduralServer2U'

/**
 * Loader GLB terkompresi Draco (< 8 MB).
 * Dipakai otomatis saat `siteConfig.json -> model.mode === "glb"`.
 * Setiap node `.glb` dengan nama sesuai `glbNode` di `serverComponents.json`
 * otomatis terhubung dengan highlight, klik, zoom kamera, dan exploded view.
 */
function GlbServer2U() {
  const { scene } = useGLTF(SITE.model.glbUrl, SITE.model.dracoDecoderPath)
  const serverRef = useRef<THREE.Group>(null)
  const stage = useServerStore((s) => s.stage)
  const isCoverOpen = useServerStore((s) => s.isCoverOpen)

  const { rootClone, parts, coverObj } = useMemo(() => {
    const clone = scene.clone(true)
    const foundParts = new Map<string, THREE.Object3D>()
    let cover: THREE.Object3D | null = null

    for (const comp of COMPONENTS) {
      const node = clone.getObjectByName(comp.model3d.glbNode)
      if (node) {
        node.removeFromParent()
        foundParts.set(comp.id, node)
      }
    }
    const c = clone.getObjectByName(SITE.model.glbCoverNode)
    if (c) cover = c
    return { rootClone: clone, parts: foundParts, coverObj: cover }
  }, [scene])

  useEffect(() => {
    if (!serverRef.current) return
    gsap.to(serverRef.current.position, {
      z: stage === 'exploring' ? SERVER_SLIDE_Z : 0,
      duration: 0.95,
      ease: 'power3.inOut',
      overwrite: 'auto',
    })
  }, [stage])

  useEffect(() => {
    if (!coverObj) return
    if (isCoverOpen) {
      gsap.to(coverObj.position, {
        y: coverObj.position.y + 2.0,
        duration: 0.72,
        ease: 'power3.out',
        onComplete: () => {
          coverObj.visible = false
        },
      })
    } else {
      coverObj.visible = true
      gsap.to(coverObj.position, { y: 0, duration: 0.65, ease: 'power3.inOut' })
    }
  }, [isCoverOpen, coverObj])

  return (
    <group ref={serverRef} name="GlbServer2U">
      <primitive object={rootClone} />
      {COMPONENTS.map((comp) => {
        const obj = parts.get(comp.id)
        if (!obj) return null
        return (
          <ComponentPart key={comp.id} id={comp.id}>
            <primitive object={obj} />
          </ComponentPart>
        )
      })}
    </group>
  )
}

/**
 * Adapter model 3D: merender geometri prosedural saat `mode === "procedural"`,
 * dan siap beralih ke file `.glb` (kompresi Draco) cukup dengan mengubah `siteConfig.json`.
 */
export function ServerModelAdapter() {
  if (SITE.model.mode === 'glb') {
    return <GlbServer2U />
  }
  return <ProceduralServer2U />
}
