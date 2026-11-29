import { useGLTF } from '@react-three/drei';
import { DRACO_PATH, WAREHOUSE_URL } from './dracoConfig';

export function WarehouseModel() {
  const { scene } = useGLTF(WAREHOUSE_URL, DRACO_PATH);
  return <primitive object={scene} />;
}
