import { useGLTF } from '@react-three/drei';
import { useEffect } from 'react';
import { DRACO_PATH, WAREHOUSE_URL } from './dracoConfig';

export function WarehouseModel({ onReady }: { onReady: () => void }) {
  const { scene } = useGLTF(WAREHOUSE_URL, DRACO_PATH);

  useEffect(() => {
    onReady();
  }, [onReady]);

  return <primitive object={scene} />;
}
