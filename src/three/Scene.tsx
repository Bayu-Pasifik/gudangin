import { useProgress } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { Suspense, useMemo, useState } from 'react';
import { LoadingScreen } from '../components/LoadingScreen';
import { CameraPath } from './CameraPath';
import { cssColor } from './theme';
import { WarehouseModel } from './WarehouseModel';

function SceneLoader() {
  const progress = useProgress((state) => state.progress);
  return <LoadingScreen progress={progress} />;
}

export default function Scene({ getProgress }: { getProgress: () => number }) {
  const [ready, setReady] = useState(false);
  const background = useMemo(() => cssColor('--bg'), []);

  return (
    <>
      <Canvas dpr={[1, 2]} camera={{ fov: 55, near: 0.1, far: 90 }}>
        <color attach="background" args={[background]} />
        <fog attach="fog" args={[background, 22, 60]} />
        <hemisphereLight intensity={1.1} />
        <directionalLight position={[6, 12, 8]} intensity={1.4} />
        <Suspense fallback={null}>
          <WarehouseModel onReady={() => setReady(true)} />
          <CameraPath getProgress={getProgress} />
        </Suspense>
      </Canvas>
      {!ready && <SceneLoader />}
    </>
  );
}
