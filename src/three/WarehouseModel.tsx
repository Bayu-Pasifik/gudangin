import { useGLTF } from '@react-three/drei';
import { useEffect, useMemo } from 'react';
import { DRACO_PATH, WAREHOUSE_URL } from './dracoConfig';
import { buildWarehouse } from './instancing';
import { AnimatedProps } from './Props';

interface Props {
  getProgress: () => number;
  onReady: () => void;
}

export function WarehouseModel({ getProgress, onReady }: Props) {
  const { scene } = useGLTF(WAREHOUSE_URL, DRACO_PATH);
  const graph = useMemo(() => buildWarehouse(scene), [scene]);

  useEffect(() => {
    onReady();
    return () => graph.dispose();
  }, [graph, onReady]);

  return (
    <>
      <primitive object={graph.root} />
      <AnimatedProps dynamic={graph.dynamic} getProgress={getProgress} />
    </>
  );
}
