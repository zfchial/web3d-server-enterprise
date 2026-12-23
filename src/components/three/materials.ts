import * as THREE from 'three'

/** Material PBR bersama untuk menekan jumlah material & draw call. */
export const MAT = {
  rackFrame: new THREE.MeshStandardMaterial({
    color: '#11161b',
    metalness: 0.78,
    roughness: 0.42,
  }),
  rackRail: new THREE.MeshStandardMaterial({
    color: '#2c353d',
    metalness: 0.85,
    roughness: 0.3,
  }),
  rackNeighbor: new THREE.MeshStandardMaterial({
    color: '#141a20',
    metalness: 0.65,
    roughness: 0.55,
  }),
  chassisSteel: new THREE.MeshStandardMaterial({
    color: '#222a32',
    metalness: 0.86,
    roughness: 0.32,
  }),
  chassisInner: new THREE.MeshStandardMaterial({
    color: '#181e24',
    metalness: 0.78,
    roughness: 0.44,
  }),
  brushedAlu: new THREE.MeshStandardMaterial({
    color: '#7c8b99',
    metalness: 0.9,
    roughness: 0.25,
  }),
  darkAnodized: new THREE.MeshStandardMaterial({
    color: '#1e262e',
    metalness: 0.82,
    roughness: 0.36,
  }),
  copper: new THREE.MeshStandardMaterial({
    color: '#b87344',
    metalness: 0.92,
    roughness: 0.24,
  }),
  pcbDark: new THREE.MeshStandardMaterial({
    color: '#13594a',
    metalness: 0.28,
    roughness: 0.45,
  }),
  pcbTrace: new THREE.MeshStandardMaterial({
    color: '#2dd4bf',
    emissive: '#0d9488',
    emissiveIntensity: 0.35,
    metalness: 0.7,
    roughness: 0.3,
  }),
  pcbBlue: new THREE.MeshStandardMaterial({
    color: '#12273b',
    metalness: 0.35,
    roughness: 0.58,
  }),
  silicon: new THREE.MeshStandardMaterial({
    color: '#171c22',
    metalness: 0.5,
    roughness: 0.35,
  }),
  goldPin: new THREE.MeshStandardMaterial({
    color: '#d4af37',
    metalness: 0.95,
    roughness: 0.22,
  }),
  cyanAccent: new THREE.MeshStandardMaterial({
    color: '#22d3ee',
    emissive: '#0ea5e9',
    emissiveIntensity: 0.9,
    metalness: 0.3,
    roughness: 0.25,
  }),
  ledGreen: new THREE.MeshStandardMaterial({
    color: '#10b981',
    emissive: '#10b981',
    emissiveIntensity: 2.2,
    toneMapped: false,
  }),
  ledCyan: new THREE.MeshStandardMaterial({
    color: '#22d3ee',
    emissive: '#22d3ee',
    emissiveIntensity: 2.0,
    toneMapped: false,
  }),
  ledAmber: new THREE.MeshStandardMaterial({
    color: '#ffb86e',
    emissive: '#f59e0b',
    emissiveIntensity: 1.5,
    toneMapped: false,
  }),
  plasticDark: new THREE.MeshStandardMaterial({
    color: '#171b20',
    metalness: 0.15,
    roughness: 0.65,
  }),
} as const
