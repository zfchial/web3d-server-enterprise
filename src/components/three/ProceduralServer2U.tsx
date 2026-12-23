import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import * as THREE from 'three'
import { useServerStore } from '../../store/useServerStore'
import { ComponentPart } from './ComponentPart'
import { MAT } from './materials'

/** Jarak geser server keluar dari rack saat mode jelajah (satuan = 10 cm). */
export const SERVER_SLIDE_Z = 3.4

/**
 * Model 3D prosedural Server Enterprise 2U (44 cm x 8,8 cm x 72 cm -> 4,4 x 0,88 x 7,2 unit).
 * Seluruh 9 komponen terpisah sesuai `serverComponents.json` dan siap diganti file `.glb`.
 */
export function ProceduralServer2U() {
  const serverRef = useRef<THREE.Group>(null)
  const coverRef = useRef<THREE.Group>(null)
  const coverMatRef = useRef<THREE.MeshStandardMaterial>(null)
  const fanBladesRef = useRef<(THREE.Group | null)[]>([])

  const stage = useServerStore((s) => s.stage)
  const isCoverOpen = useServerStore((s) => s.isCoverOpen)

  // Material casing atas yang bisa memudar saat dibuka
  const coverMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#263039',
        metalness: 0.86,
        roughness: 0.3,
        transparent: true,
        opacity: 1,
      }),
    []
  )

  useEffect(() => () => coverMat.dispose(), [coverMat])

  // Animasi server meluncur keluar / masuk rack
  useEffect(() => {
    const grp = serverRef.current
    if (!grp) return
    gsap.to(grp.position, {
      z: stage === 'exploring' ? SERVER_SLIDE_Z : 0,
      duration: 0.95,
      ease: 'power3.inOut',
      overwrite: 'auto',
    })
  }, [stage])

  // Animasi buka / tutup casing atas
  useEffect(() => {
    const cover = coverRef.current
    if (!cover) return
    const mat = coverMatRef.current ?? coverMat

    if (isCoverOpen) {
      gsap.to(cover.position, {
        y: 2.0,
        z: -0.4,
        duration: 0.72,
        ease: 'power3.out',
        overwrite: 'auto',
      })
      gsap.to(mat, {
        opacity: 0,
        duration: 0.55,
        ease: 'power2.out',
        overwrite: 'auto',
        onComplete: () => {
          if (coverRef.current) coverRef.current.visible = false
        },
      })
    } else {
      cover.visible = true
      gsap.to(cover.position, {
        y: 0,
        z: 0,
        duration: 0.65,
        ease: 'power3.inOut',
        overwrite: 'auto',
      })
      gsap.to(mat, {
        opacity: 1,
        duration: 0.45,
        ease: 'power2.in',
        overwrite: 'auto',
      })
    }
  }, [isCoverOpen, coverMat])

  // Rotasi bilah 6 kipas pendingin
  useFrame((_, delta) => {
    const step = delta * 9
    for (const blade of fanBladesRef.current) {
      if (blade) blade.rotation.z += step
    }
  })

  // Koordinat 12 bay drive depan (4 kolom x 3 baris)
  const driveBays = useMemo(() => {
    const list: [number, number][] = []
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        list.push([-1.56 + c * 1.04, 0.25 - r * 0.25])
      }
    }
    return list
  }, [])

  // Koordinat 6 kipas pendingin
  const fanXs = useMemo(() => [-1.8, -1.08, -0.36, 0.36, 1.08, 1.8], [])

  // Koordinat 16 slot RAM terisi + 16 slot kosong di kiri-kanan 2 CPU
  const ramSlots = useMemo(() => {
    const xGroups = [-1.62, -1.52, -1.42, -1.32, -0.36, -0.26, -0.16, -0.06, 0.92, 1.02, 1.12, 1.22]
    return xGroups.map((x, idx) => ({ x, populated: idx % 3 !== 2 }))
  }, [])

  return (
    <group ref={serverRef} name="RackCoreE2000">
      {/* ==================== RANGKA CHASSIS 2U ==================== */}
      <group name="ChassisBase">
        {/* Pelat dasar */}
        <mesh position={[0, -0.45, 0]} material={MAT.chassisSteel} castShadow receiveShadow>
          <boxGeometry args={[4.45, 0.05, 7.1]} />
        </mesh>
        {/* Dinding samping kiri & kanan */}
        {[-2.2, 2.2].map((x, i) => (
          <mesh key={i} position={[x, 0, 0]} material={MAT.chassisSteel} castShadow receiveShadow>
            <boxGeometry args={[0.05, 0.9, 7.1]} />
          </mesh>
        ))}
        {/* Dinding belakang (sebagian terbuka untuk PSU & PCIe) */}
        <mesh position={[0, -0.28, -3.52]} material={MAT.chassisInner}>
          <boxGeometry args={[4.4, 0.3, 0.05]} />
        </mesh>
        {/* Rack ears (telinga pemasangan rack) depan kiri & kanan + pegangan */}
        {[-2.34, 2.34].map((x, i) => (
          <group key={i} position={[x, 0, 3.56]}>
            <mesh material={MAT.brushedAlu} castShadow>
              <boxGeometry args={[0.24, 0.88, 0.08]} />
            </mesh>
            {/* Pegangan tarik */}
            <mesh position={[i === 0 ? -0.04 : 0.04, 0, 0.14]} material={MAT.darkAnodized}>
              <boxGeometry args={[0.07, 0.62, 0.22]} />
            </mesh>
          </group>
        ))}
        {/* Indikator LED status depan kanan (Online, Aktivitas, ID) */}
        <mesh position={[2.32, 0.25, 3.62]} material={MAT.ledGreen}>
          <boxGeometry args={[0.06, 0.06, 0.03]} />
        </mesh>
        <mesh position={[2.32, 0.12, 3.62]} material={MAT.ledCyan}>
          <boxGeometry args={[0.06, 0.06, 0.03]} />
        </mesh>
        <mesh position={[2.32, -0.01, 3.62]} material={MAT.ledAmber}>
          <boxGeometry args={[0.06, 0.06, 0.03]} />
        </mesh>
      </group>

      {/* ==================== PENUTUP CASING ATAS ==================== */}
      <group ref={coverRef} name="Cover">
        <mesh position={[0, 0.45, -0.25]} material={coverMat} castShadow receiveShadow>
          <boxGeometry args={[4.46, 0.05, 6.6]} />
          <meshStandardMaterial
            ref={coverMatRef}
            color="#263039"
            metalness={0.86}
            roughness={0.3}
            transparent
            opacity={1}
          />
        </mesh>
        {/* Strip aksen cyan di bagian depan tutup */}
        <mesh position={[0, 0.48, 2.95]} material={MAT.cyanAccent}>
          <boxGeometry args={[3.9, 0.02, 0.06]} />
        </mesh>
      </group>

      {/* ==================== 1. MOTHERBOARD ==================== */}
      <ComponentPart id="motherboard">
        <group position={[-0.2, -0.35, -0.95]}>
          {/* Papan PCB utama (hijau-teal server enterprise) */}
          <mesh material={MAT.pcbDark} castShadow receiveShadow>
            <boxGeometry args={[3.85, 0.07, 4.65]} />
          </mesh>

          {/* Bingkai silkscreen / jalur tepi PCB agar kontras jelas */}
          <mesh position={[0, 0.04, 2.26]} material={MAT.pcbTrace}>
            <boxGeometry args={[3.72, 0.012, 0.03]} />
          </mesh>
          <mesh position={[0, 0.04, -2.26]} material={MAT.pcbTrace}>
            <boxGeometry args={[3.72, 0.012, 0.03]} />
          </mesh>
          <mesh position={[-1.86, 0.04, 0]} material={MAT.pcbTrace}>
            <boxGeometry args={[0.03, 0.012, 4.52]} />
          </mesh>
          <mesh position={[1.86, 0.04, 0]} material={MAT.pcbTrace}>
            <boxGeometry args={[0.03, 0.012, 4.52]} />
          </mesh>

          {/* Jalur sirkuit (copper/gold traces) di permukaan PCB */}
          {[-1.2, -0.5, 0.2, 0.95].map((z, i) => (
            <mesh key={`tr-${i}`} position={[0, 0.038, z]} material={MAT.goldPin}>
              <boxGeometry args={[3.45, 0.01, 0.03]} />
            </mesh>
          ))}
          {[-1.3, 0.0, 1.3].map((x, i) => (
            <mesh key={`tv-${i}`} position={[x, 0.038, 0]} material={MAT.pcbTrace}>
              <boxGeometry args={[0.025, 0.01, 4.2]} />
            </mesh>
          ))}

          {/* 6 Standoff kuningan (baud pemasangan motherboard) */}
          {[
            [-1.72, -2.05],
            [1.72, -2.05],
            [-1.72, 0],
            [1.72, 0],
            [-1.72, 2.05],
            [1.72, 2.05],
          ].map(([sx, sz], i) => (
            <mesh key={`st-${i}`} position={[sx, 0.045, sz]} material={MAT.goldPin}>
              <cylinderGeometry args={[0.06, 0.06, 0.03, 12]} />
            </mesh>
          ))}

          {/* Chipset Intel C741 PCH + heatsink sirip aluminium & aksen cyan */}
          <group position={[1.05, 0.09, -0.55]}>
            <mesh material={MAT.darkAnodized} castShadow>
              <boxGeometry args={[0.58, 0.11, 0.58]} />
            </mesh>
            {[-0.2, -0.1, 0, 0.1, 0.2].map((fx, i) => (
              <mesh key={i} position={[fx, 0.065, 0]} material={MAT.brushedAlu}>
                <boxGeometry args={[0.04, 0.04, 0.54]} />
              </mesh>
            ))}
            <mesh position={[0, 0.09, 0]} material={MAT.cyanAccent}>
              <boxGeometry args={[0.24, 0.015, 0.24]} />
            </mesh>
          </group>

          {/* Chip BMC Manajemen (IPMI/Redfish) + baterai CMOS perak */}
          <mesh position={[1.1, 0.065, -1.55]} material={MAT.silicon}>
            <boxGeometry args={[0.34, 0.06, 0.34]} />
          </mesh>
          <mesh position={[1.1, 0.098, -1.55]} material={MAT.brushedAlu}>
            <boxGeometry args={[0.2, 0.01, 0.2]} />
          </mesh>
          <mesh position={[1.42, 0.065, 0.55]} material={MAT.brushedAlu}>
            <cylinderGeometry args={[0.16, 0.16, 0.045, 18]} />
          </mesh>

          {/* 6 Slot PCIe 5.0 dengan pelindung logam (reinforced steel armor) */}
          {[-1.5, -1.12, -0.74, -0.36, 0.02, 0.4].map((x, i) => (
            <group key={`pcie-${i}`} position={[x, 0.075, -1.45]}>
              <mesh material={MAT.brushedAlu}>
                <boxGeometry args={[0.11, 0.09, 1.18]} />
              </mesh>
              <mesh position={[0, 0.02, 0]} material={MAT.plasticDark}>
                <boxGeometry args={[0.06, 0.07, 1.1]} />
              </mesh>
            </group>
          ))}

          {/* Deretan VRM Chokes & Kapasitor solid di sisi atas/bawah area CPU */}
          {[-1.2, -0.95, -0.7, -0.45, -0.1, 0.15, 0.4, 0.65].map((vx, i) => (
            <group key={`vrm-${i}`} position={[vx, 0.08, 1.85]}>
              <mesh material={MAT.darkAnodized}>
                <boxGeometry args={[0.14, 0.1, 0.14]} />
              </mesh>
              <mesh position={[0, 0.02, -0.2]} material={MAT.brushedAlu}>
                <cylinderGeometry args={[0.055, 0.055, 0.12, 10]} />
              </mesh>
            </group>
          ))}

          {/* Konektor daya 24-pin & MCIO di sisi kanan papan */}
          <mesh position={[1.65, 0.1, 1.3]} material={MAT.plasticDark}>
            <boxGeometry args={[0.22, 0.14, 0.72]} />
          </mesh>
          <mesh position={[1.65, 0.175, 1.3]} material={MAT.goldPin}>
            <boxGeometry args={[0.12, 0.02, 0.62]} />
          </mesh>
        </group>
      </ComponentPart>

      {/* ==================== 2. CPU (DUAL SOCKET + HEATSINK) ==================== */}
      <ComponentPart id="cpu">
        {[-0.84, 0.4].map((x, idx) => (
          <group key={idx} position={[x, -0.1, 0.3]}>
            {/* Socket LGA4677 */}
            <mesh position={[0, -0.22, 0]} material={MAT.darkAnodized}>
              <boxGeometry args={[0.74, 0.08, 0.96]} />
            </mesh>
            {/* Baseplate tembaga */}
            <mesh position={[0, -0.15, 0]} material={MAT.copper}>
              <boxGeometry args={[0.66, 0.06, 0.88]} />
            </mesh>
            {/* Sirip heatsink aluminium */}
            {[-0.34, -0.22, -0.11, 0, 0.11, 0.22, 0.34].map((fz, fi) => (
              <mesh key={fi} position={[0, 0.05, fz]} material={MAT.brushedAlu} castShadow>
                <boxGeometry args={[0.68, 0.34, 0.045]} />
              </mesh>
            ))}
            {/* Pipa panas tembaga (heatpipes) */}
            {[-0.18, 0.18].map((hx, hi) => (
              <mesh key={hi} position={[hx, 0.23, 0]} rotation={[Math.PI / 2, 0, 0]} material={MAT.copper}>
                <cylinderGeometry args={[0.03, 0.03, 0.82, 10]} />
              </mesh>
            ))}
          </group>
        ))}
      </ComponentPart>

      {/* ==================== 3. RAM (DDR5 ECC RDIMM) ==================== */}
      <ComponentPart id="ram">
        <group position={[0, -0.22, 0.3]}>
          {ramSlots.map(({ x, populated }, idx) => (
            <group key={idx} position={[x, 0, 0]}>
              {/* Slot DIMM di papan */}
              <mesh position={[0, -0.12, 0]} material={MAT.plasticDark}>
                <boxGeometry args={[0.045, 0.05, 1.32]} />
              </mesh>
              {populated && (
                <>
                  {/* Keping DDR5 ECC + heatspreader */}
                  <mesh position={[0, 0.03, 0]} material={MAT.pcbBlue} castShadow>
                    <boxGeometry args={[0.032, 0.26, 1.26]} />
                  </mesh>
                  {/* Aksen strip perak/cyan atas */}
                  <mesh position={[0, 0.165, 0]} material={MAT.brushedAlu}>
                    <boxGeometry args={[0.036, 0.025, 1.24]} />
                  </mesh>
                </>
              )}
            </group>
          ))}
        </group>
      </ComponentPart>

      {/* ==================== 4. DISK SSD/NVMe/HDD (12 BAY HOT-SWAP) ==================== */}
      <ComponentPart id="storage">
        <group position={[0, 0, 2.95]}>
          {/* Sangkar (cage) backplane penyimpanan */}
          <mesh position={[0, 0, -0.45]} material={MAT.chassisInner}>
            <boxGeometry args={[4.28, 0.82, 0.12]} />
          </mesh>
          {/* 12 caddy hot-swap 3.5"/2.5" */}
          {driveBays.map(([bx, by], idx) => (
            <group key={idx} position={[bx, by, 0]}>
              {/* Bodi disk */}
              <mesh material={MAT.darkAnodized} castShadow>
                <boxGeometry args={[0.96, 0.21, 1.05]} />
              </mesh>
              {/* Bezel depan + tombol kait */}
              <mesh position={[0, 0, 0.54]} material={MAT.chassisSteel}>
                <boxGeometry args={[0.94, 0.19, 0.04]} />
              </mesh>
              {/* Kait hot-swap warna aksen biru/cyan pada 4 NVMe pertama */}
              <mesh position={[-0.36, 0, 0.565]} material={idx < 4 ? MAT.cyanAccent : MAT.brushedAlu}>
                <boxGeometry args={[0.14, 0.12, 0.03]} />
              </mesh>
              {/* LED status tiap drive */}
              <mesh position={[0.38, 0.03, 0.565]} material={idx < 4 ? MAT.ledCyan : MAT.ledGreen}>
                <boxGeometry args={[0.05, 0.04, 0.02]} />
              </mesh>
            </group>
          ))}
        </group>
      </ComponentPart>

      {/* ==================== 5. KIPAS PENDINGIN (6 HOT-SWAP FAN WALL) ==================== */}
      <ComponentPart id="fans">
        <group position={[0, 0, 1.7]}>
          {/* Rel pegangan dinding kipas */}
          <mesh position={[0, -0.37, 0]} material={MAT.chassisInner}>
            <boxGeometry args={[4.28, 0.06, 0.44]} />
          </mesh>
          {fanXs.map((fx, idx) => (
            <group key={idx} position={[fx, -0.02, 0]}>
              {/* Rumah kipas (shroud) */}
              <mesh material={MAT.plasticDark} castShadow>
                <boxGeometry args={[0.64, 0.68, 0.38]} />
              </mesh>
              {/* Tab tarik hot-swap di atas */}
              <mesh position={[0, 0.36, 0]} material={MAT.cyanAccent}>
                <boxGeometry args={[0.24, 0.04, 0.14]} />
              </mesh>
              {/* Rotor & bilah berputar */}
              <group
                ref={(el) => {
                  fanBladesRef.current[idx] = el
                }}
                position={[0, 0, 0.2]}
              >
                <mesh rotation={[Math.PI / 2, 0, 0]} material={MAT.brushedAlu}>
                  <cylinderGeometry args={[0.09, 0.09, 0.06, 12]} />
                </mesh>
                {[0, 1, 2, 3, 4].map((b) => (
                  <mesh
                    key={b}
                    rotation={[0, 0, (b * Math.PI * 2) / 5]}
                    position={[0, 0, 0]}
                    material={MAT.darkAnodized}
                  >
                    <boxGeometry args={[0.07, 0.48, 0.02]} />
                  </mesh>
                ))}
              </group>
            </group>
          ))}
        </group>
      </ComponentPart>

      {/* ==================== 6. POWER SUPPLY (DUAL 1+1 REDUNDAN) ==================== */}
      <ComponentPart id="psu">
        <group position={[1.7, 0.02, -2.55]}>
          {[-0.2, 0.2].map((py, idx) => (
            <group key={idx} position={[0, py, 0]}>
              {/* Bodi PSU 1600W */}
              <mesh material={MAT.brushedAlu} castShadow>
                <boxGeometry args={[0.84, 0.34, 1.85]} />
              </mesh>
              {/* Pelat belakang + soket daya */}
              <mesh position={[0, 0, -0.94]} material={MAT.darkAnodized}>
                <boxGeometry args={[0.8, 0.3, 0.04]} />
              </mesh>
              {/* Pegangan tarik hot-swap */}
              <mesh position={[0.24, 0, -1.03]} material={MAT.cyanAccent}>
                <boxGeometry args={[0.16, 0.14, 0.14]} />
              </mesh>
              {/* LED status hijau 1+1 */}
              <mesh position={[-0.28, 0.07, -0.965]} material={MAT.ledGreen}>
                <boxGeometry args={[0.06, 0.06, 0.02]} />
              </mesh>
            </group>
          ))}
        </group>
      </ComponentPart>

      {/* ==================== 7. RAID CONTROLLER ==================== */}
      <ComponentPart id="raid">
        <group position={[-1.1, -0.05, -2.55]}>
          {/* PCB kartu RAID */}
          <mesh material={MAT.pcbBlue} castShadow>
            <boxGeometry args={[0.07, 0.56, 1.38]} />
          </mesh>
          {/* Heatsink ROC RAID */}
          <mesh position={[0.07, 0.02, 0.08]} material={MAT.brushedAlu}>
            <boxGeometry args={[0.09, 0.3, 0.42]} />
          </mesh>
          {/* Modul CacheVault */}
          <mesh position={[0.06, -0.1, -0.38]} material={MAT.darkAnodized}>
            <boxGeometry args={[0.06, 0.2, 0.32]} />
          </mesh>
          {/* Bracket PCIe belakang */}
          <mesh position={[0, 0, -0.71]} material={MAT.brushedAlu}>
            <boxGeometry args={[0.16, 0.62, 0.04]} />
          </mesh>
        </group>
      </ComponentPart>

      {/* ==================== 8. KARTU JARINGAN (DUAL 25GbE) ==================== */}
      <ComponentPart id="nic">
        <group position={[-0.6, -0.08, -2.65]}>
          {/* PCB kartu NIC */}
          <mesh material={MAT.pcbDark} castShadow>
            <boxGeometry args={[0.07, 0.5, 1.18]} />
          </mesh>
          {/* Heatsink kontroler jaringan */}
          <mesh position={[0.06, 0, 0.05]} material={MAT.copper}>
            <boxGeometry args={[0.07, 0.24, 0.32]} />
          </mesh>
          {/* Bracket belakang + 2 port SFP28 */}
          <mesh position={[0, 0, -0.61]} material={MAT.brushedAlu}>
            <boxGeometry args={[0.16, 0.56, 0.04]} />
          </mesh>
          {[-0.12, 0.12].map((py, i) => (
            <mesh key={i} position={[0, py, -0.65]} material={MAT.darkAnodized}>
              <boxGeometry args={[0.1, 0.11, 0.08]} />
            </mesh>
          ))}
          {/* LED link aktif */}
          <mesh position={[0.05, 0.18, -0.64]} material={MAT.ledCyan}>
            <boxGeometry args={[0.03, 0.03, 0.02]} />
          </mesh>
        </group>
      </ComponentPart>

      {/* ==================== 9. GPU OPSIONAL (NVIDIA L4) ==================== */}
      <ComponentPart id="gpu">
        <group position={[-1.7, -0.05, -2.2]}>
          {/* Shroud aluminium gelap beraksen cyan */}
          <mesh material={MAT.darkAnodized} castShadow>
            <boxGeometry args={[0.24, 0.58, 1.88]} />
          </mesh>
          {/* Strip aksen AI cyan */}
          <mesh position={[0, 0.3, 0]} material={MAT.cyanAccent}>
            <boxGeometry args={[0.25, 0.025, 1.6]} />
          </mesh>
          {/* Kisi pendingin belakang */}
          <mesh position={[0, 0, -0.96]} material={MAT.brushedAlu}>
            <boxGeometry args={[0.22, 0.56, 0.04]} />
          </mesh>
        </group>
      </ComponentPart>
    </group>
  )
}
