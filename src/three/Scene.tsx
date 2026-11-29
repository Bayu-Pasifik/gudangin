import { Canvas } from '@react-three/fiber';
import { Suspense } from 'react';
import { WarehouseModel } from './WarehouseModel';

export default function Scene() {
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [-1, 2.4, 11], fov: 55 }}>
      <hemisphereLight intensity={1.1} />
      <directionalLight position={[6, 12, 8]} intensity={1.4} />
      <Suspense fallback={null}>
        <WarehouseModel />
      </Suspense>
    </Canvas>
  );
}
