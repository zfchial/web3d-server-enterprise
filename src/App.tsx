import { useEffect, useState } from 'react'
import { ServerCanvas } from './components/three/ServerCanvas'
import { ComponentInfoPanel } from './components/ui/ComponentInfoPanel'
import { ComponentSidebar } from './components/ui/ComponentSidebar'
import { ControlToolbar } from './components/ui/ControlToolbar'
import { HeaderBar } from './components/ui/HeaderBar'
import { LandingOverlay } from './components/ui/LandingOverlay'
import { LoadingScreen } from './components/ui/LoadingScreen'
import { QuoteModal } from './components/ui/QuoteModal'
import { WebGLFallback } from './components/ui/WebGLFallback'
import { track } from './utils/analytics'
import { isWebGLAvailable } from './utils/webglDetect'

export function App() {
  const [webglOk, setWebglOk] = useState<boolean>(() => isWebGLAvailable())

  useEffect(() => {
    if (!webglOk) track('webgl_fallback', { reason: 'unavailable_or_lost' })
  }, [webglOk])

  return (
    <div className="relative h-full w-full overflow-hidden bg-background text-on-background">
      {webglOk ? (
        <>
          <ServerCanvas onContextLost={() => setWebglOk(false)} />
          <LoadingScreen />
          <HeaderBar />
          <LandingOverlay />
          <ComponentSidebar />
          <ComponentInfoPanel />
          <ControlToolbar />
        </>
      ) : (
        <div className="h-full w-full overflow-y-auto">
          <WebGLFallback />
        </div>
      )}

      <QuoteModal />
    </div>
  )
}

export default App
