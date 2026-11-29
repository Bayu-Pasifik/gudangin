import { useGLTF } from '@react-three/drei';
import { useEffect, useMemo } from 'react';
import { DRACO_PATH, WAREHOUSE_URL } from './dracoConfig';
import { buildWarehouse } from './instancing';
import { AnimatedProps, type Motion } from './Props';
import { applyShadows } from './shadows';
import { ZoneCulling } from './ZoneCulling';

interface Props {
  getProgress: () => number;
  onReady: () => void;
  motion: Motion;
  shadows: boolean;
}

export function WarehouseModel({ getProgress, onReady, motion, shadows }: Props) {
  const { scene } = useGLTF(WAREHOUSE_URL, DRACO_PATH);
  const graph = useMemo(() => buildWarehouse(scene), [scene]);

  useEffect(() => {
    onReady();
    return () => graph.dispose();
  }, [graph, onReady]);

  useEffect(() => applyShadows(graph, shadows), [graph, shadows]);

  return (
    <>
      <primitive object={graph.root} />
      <AnimatedProps dynamic={graph.dynamic} getProgress={getProgress} motion={motion} />
      <ZoneCulling zones={graph.zones} />
    </>
  );
}
