import { Suspense, useState } from 'react'
import { ContactShadows, Environment, Grid, Lightformer, PerformanceMonitor } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import { CameraRig } from './CameraRig'
import { ServerModelAdapter } from './ServerModelAdapter'
import { ServerRack } from './ServerRack'

interface ServerCanvasProps {
  onContextLost: () => void
}

/**
 * Kanvas 3D utama dengan pencahayaan data center, bayangan halus,
 * Environment reflections, dan adaptasi DPR untuk target 60 fps desktop / >=30 fps mobile.
 */
export function ServerCanvas({ onContextLost }: ServerCanvasProps) {
  const [dpr, setDpr] = useState(1.5)
  const [degraded, setDegraded] = useState(false)

  return (
    <div className="fixed inset-0 z-0 h-full w-full bg-background">
      <Canvas
        shadows={!degraded}
        dpr={dpr}
        camera={{ fov: 42, near: 0.1, far: 100, position: [4.4, 2.1, 8.6] }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
        }}
        onCreated={({ gl }) => {
          const dom = gl.domElement
          dom.addEventListener('webglcontextlost', (e) => {
            e.preventDefault()
            onContextLost()
          })
        }}
      >
        <color attach="background" args={['#0a0f13']} />
        <fog attach="fog" args={['#0a0f13', 16, 36]} />

        <PerformanceMonitor
          onDecline={() => {
            setDpr(1)
            setDegraded(true)
          }}
          onIncline={() => {
            setDpr(Math.min(1.75, window.devicePixelRatio || 1.5))
            setDegraded(false)
          }}
        />

        {/* Pencahayaan data center: ambient dingin, key light, rim biru & cyan */}
        <ambientLight intensity={0.45} color="#cbd5e1" />
        <directionalLight
          position={[6, 10, 8]}
          intensity={1.7}
          color="#e0f2fe"
          castShadow={!degraded}
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={28}
          shadow-camera-left={-7}
          shadow-camera-right={7}
          shadow-camera-top={7}
          shadow-camera-bottom={-7}
        />
        <pointLight position={[-6, 3.5, 5]} intensity={14} distance={20} color="#0ea5e9" />
        <pointLight position={[5, 2, -4]} intensity={10} distance={18} color="#22d3ee" />

        {/* Refleksi logam realistis tanpa HDR eksternal agar muat cepat */}
        <Environment resolution={128} frames={1}>
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#e0f2fe"
            scale={[10, 4, 1]}
            position={[0, 7, 4]}
            rotation={[Math.PI / 2, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={2.2}
            color="#0ea5e9"
            scale={[8, 6, 1]}
            position={[-8, 2, 2]}
            rotation={[0, Math.PI / 2, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            color="#22d3ee"
            scale={[8, 6, 1]}
            position={[8, 2, -2]}
            rotation={[0, -Math.PI / 2, 0]}
          />
        </Environment>

        {/* Lantai data center dengan grid halus */}
        <Grid
          position={[0, -3.79, 1]}
          args={[32, 32]}
          cellSize={0.75}
          cellThickness={0.5}
          cellColor="#1b2a36"
          sectionSize={3}
          sectionThickness={1}
          sectionColor="#234b64"
          fadeDistance={24}
          fadeStrength={1.6}
          infiniteGrid
        />
        {!degraded && (
          <ContactShadows
            position={[0, -3.78, 1]}
            opacity={0.55}
            scale={18}
            blur={2.4}
            far={6}
            color="#02060a"
          />
        )}

        <Suspense fallback={null}>
          <ServerRack />
          <ServerModelAdapter />
        </Suspense>

        <CameraRig />
      </Canvas>
    </div>
  )
}
