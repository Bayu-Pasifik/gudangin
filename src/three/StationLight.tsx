import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { Color, type PointLight, type Vector3 } from 'three';
import { tour } from '../data/tour';
import { cssColor } from './theme';

/** One accent per station so each area has its own identity. */
const ACCENTS: Record<string, `--${string}`> = {
  scan: '--cyan',
  storage: '--paper',
  cold: '--cyan',
  picking: '--warn',
  sort: '--cyan',
  loading: '--ok',
};

interface Props {
  target: Vector3;
  getProgress: () => number;
}

/** A single light that follows the camera focus: cheaper than one light per station. */
export function StationLight({ target, getProgress }: Props) {
  const light = useRef<PointLight>(null);
  const colors = useMemo(
    () => tour.stations.map((s) => new Color(cssColor(ACCENTS[s.id] ?? '--safety'))),
    [],
  );

  useFrame(() => {
    if (!light.current) return;
    const progress = getProgress();
    let index = 0;
    while (index < tour.stations.length - 1 && progress > tour.stations[index].range[1]) {
      index += 1;
    }
    light.current.color.lerp(colors[index], 0.08);
    light.current.position.set(target.x, target.y + 2.5, target.z);
  });

  return <pointLight ref={light} intensity={18} distance={12} />;
}
