import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ScrollControls } from '@react-three/drei';
import { EffectComposer, Bloom, DepthOfField } from '@react-three/postprocessing';
import SkyWorld from './components/SkyWorld';

function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#000' }}>
      <Canvas camera={{ position: [0, 0, 5], fov: 60 }} dpr={[1, 1.5]}>
        <color attach="background" args={['#0a0f1e']} />
        {/* Soft fog for deep atmospheric scattering */}
        <fog attach="fog" args={['#a2cce3', 5, 60]} />
        
        <Suspense fallback={null}>
          <ScrollControls pages={6} damping={0.15} distance={1.5}>
            <SkyWorld />
          </ScrollControls>
        </Suspense>

        {/* Cinematic Post-Processing Effects */}
        <EffectComposer>
          <Bloom luminanceThreshold={0.5} mipmapBlur luminanceSmoothing={0.9} intensity={1.5} />
          <DepthOfField focusDistance={0.01} focalLength={0.02} bokehScale={2} height={480} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}

export default App;
