import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { MAT } from './materials'

/** Siluet unit server tetangga di dalam rack (atas & bawah RackCore E2000). */
const NEIGHBOR_SLOTS = [-2.55, -1.65, 1.65, 2.55]

/**
 * Kabinet Rack Enterprise 42U (potongan fokus tengah) beserta rel geser
 * dan indikator LED halus untuk suasana data center.
 */
export function ServerRack() {
  const pulseRef = useRef<THREE.MeshStandardMaterial>(null)

  useFrame(({ clock }) => {
    if (pulseRef.current) {
      const t = clock.getElapsedTime()
      pulseRef.current.emissiveIntensity = 1.4 + Math.sin(t * 2.4) * 0.65
    }
  })

  const rackW = 5.15
  const rackH = 7.4
  const rackD = 7.8

  return (
    <group name="ServerRack" position={[0, 0, -0.35]}>
      {/* 4 Tiang vertikal utama */}
      {[
        [-rackW / 2, -rackD / 2],
        [rackW / 2, -rackD / 2],
        [-rackW / 2, rackD / 2],
        [rackW / 2, rackD / 2],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0, z]} material={MAT.rackFrame} castShadow receiveShadow>
          <boxGeometry args={[0.24, rackH, 0.24]} />
        </mesh>
      ))}

      {/* Rel mounting depan kiri & kanan dengan aksen metalik */}
      {[-rackW / 2 + 0.16, rackW / 2 - 0.16].map((x, i) => (
        <mesh key={i} position={[x, 0, rackD / 2 - 0.08]} material={MAT.rackRail}>
          <boxGeometry args={[0.1, rackH - 0.4, 0.06]} />
        </mesh>
      ))}

      {/* Panel atas & bawah rack */}
      <mesh position={[0, rackH / 2, 0]} material={MAT.rackFrame} receiveShadow>
        <boxGeometry args={[rackW + 0.24, 0.18, rackD + 0.24]} />
      </mesh>
      <mesh position={[0, -rackH / 2, 0]} material={MAT.rackFrame} receiveShadow>
        <boxGeometry args={[rackW + 0.24, 0.18, rackD + 0.24]} />
      </mesh>

      {/* Dinding samping semi-terbuka (bilah horizontal) */}
      {[-2.4, 0, 2.4].map((y, i) => (
        <group key={i}>
          <mesh position={[-rackW / 2 - 0.02, y, 0]} material={MAT.rackFrame}>
            <boxGeometry args={[0.06, 0.14, rackD]} />
          </mesh>
          <mesh position={[rackW / 2 + 0.02, y, 0]} material={MAT.rackFrame}>
            <boxGeometry args={[0.06, 0.14, rackD]} />
          </mesh>
        </group>
      ))}

      {/* Rel geser (sliding rails) untuk RackCore E2000 di slot tengah (Y = 0) */}
      {[-2.38, 2.38].map((x, i) => (
        <mesh key={i} position={[x, 0, 0.35]} material={MAT.brushedAlu}>
          <boxGeometry args={[0.08, 0.26, rackD + 0.8]} />
        </mesh>
      ))}

      {/* Strip cahaya cyan halus di sisi dalam depan rack */}
      {[-rackW / 2 + 0.14, rackW / 2 - 0.14].map((x, i) => (
        <mesh key={i} position={[x, 0, rackD / 2 - 0.16]}>
          <boxGeometry args={[0.025, rackH - 0.8, 0.025]} />
          <meshStandardMaterial
            ref={i === 0 ? pulseRef : undefined}
            color="#22d3ee"
            emissive="#0ea5e9"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Unit server tetangga (siluet gelap agar RackCore E2000 menonjol) */}
      {NEIGHBOR_SLOTS.map((y, idx) => (
        <group key={idx} position={[0, y, -0.05]}>
          <mesh material={MAT.rackNeighbor} castShadow receiveShadow>
            <boxGeometry args={[4.55, 0.78, 7.1]} />
          </mesh>
          {/* Ventilasi bezel depan */}
          <mesh position={[-0.35, 0, 3.56]} material={MAT.plasticDark}>
            <boxGeometry args={[3.4, 0.52, 0.04]} />
          </mesh>
          {/* Lampu LED status kecil */}
          <mesh position={[1.85, 0.12, 3.58]} material={MAT.ledGreen}>
            <boxGeometry args={[0.09, 0.09, 0.03]} />
          </mesh>
          <mesh position={[2.02, 0.12, 3.58]} material={idx % 2 === 0 ? MAT.ledCyan : MAT.ledAmber}>
            <boxGeometry args={[0.09, 0.09, 0.03]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
