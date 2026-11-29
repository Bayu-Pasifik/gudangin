import { useProgress } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { Suspense, useCallback, useMemo, useState } from 'react';
import { LoadingScreen } from '../components/LoadingScreen';
import { useIsMobile } from '../hooks/useIsMobile';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { CameraPath, FOG_FAR, FOG_NEAR } from './CameraPath';
import { cssColor } from './theme';
import { WarehouseModel } from './WarehouseModel';

function SceneLoader() {
  const progress = useProgress((state) => state.progress);
  return <LoadingScreen progress={progress} />;
}

interface Props {
  getProgress: () => number;
  /** False once the tour has scrolled out of view, to stop rendering. */
  active: boolean;
}

export default function Scene({ getProgress, active }: Props) {
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const background = useMemo(() => cssColor('--bg'), []);
  const mobile = useIsMobile();
  const still = useReducedMotion();
  const motion = still ? 'off' : mobile ? 'light' : 'full';

  return (
    <>
      <Canvas
        dpr={[1, mobile ? 1.5 : 2]}
        shadows={mobile ? false : 'percentage'}
        frameloop={active ? 'always' : 'never'}
        camera={{ fov: 55, near: 0.3, far: 320 }}
      >
        <color attach="background" args={[background]} />
        <fog attach="fog" args={[background, FOG_NEAR, FOG_FAR]} />
        <hemisphereLight intensity={1.1} />
        <Suspense fallback={null}>
          <WarehouseModel
            getProgress={getProgress}
            onReady={onReady}
            motion={motion}
            shadows={!mobile}
          />
          <CameraPath getProgress={getProgress} still={still} shadows={!mobile} />
        </Suspense>
      </Canvas>
      {!ready && <SceneLoader />}
    </>
  );
}
