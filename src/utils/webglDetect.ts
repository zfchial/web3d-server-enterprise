/** Deteksi dukungan WebGL serta dukungan query `?fallback=1` untuk pengujian. */
export function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return true
  const params = new URLSearchParams(window.location.search)
  if (params.get('fallback') === '1') return false
  try {
    const canvas = document.createElement('canvas')
    const ctx =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false })
    return Boolean(ctx)
  } catch {
    return false
  }
}
