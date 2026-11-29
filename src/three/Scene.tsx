import { useProgress } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { Suspense, useCallback, useMemo, useState } from 'react';
import { LoadingScreen } from '../components/LoadingScreen';
import { CameraPath, FOG_FAR, FOG_NEAR } from './CameraPath';
import { cssColor } from './theme';
import { WarehouseModel } from './WarehouseModel';

function SceneLoader() {
  const progress = useProgress((state) => state.progress);
  return <LoadingScreen progress={progress} />;
}

export default function Scene({ getProgress }: { getProgress: () => number }) {
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const background = useMemo(() => cssColor('--bg'), []);

  return (
    <>
      <Canvas dpr={[1, 2]} camera={{ fov: 55, near: 0.3, far: 320 }}>
        <color attach="background" args={[background]} />
        <fog attach="fog" args={[background, FOG_NEAR, FOG_FAR]} />
        <hemisphereLight intensity={1.1} />
        <directionalLight position={[6, 12, 8]} intensity={1.4} />
        <Suspense fallback={null}>
          <WarehouseModel getProgress={getProgress} onReady={onReady} />
          <CameraPath getProgress={getProgress} />
        </Suspense>
      </Canvas>
      {!ready && <SceneLoader />}
    </>
  );
}
