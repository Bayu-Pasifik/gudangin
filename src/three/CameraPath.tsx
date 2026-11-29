import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { PerspectiveCamera, Vector3 } from 'three';
import { tour } from '../data/tour';
import { createCameraPath, type CameraStop } from './cameraMath';
import { DRACO_PATH, WAREHOUSE_URL } from './dracoConfig';

const LANDSCAPE_FOV = 55;
// Portrait screens need a wider vertical angle to keep the station in frame.
const PORTRAIT_FOV = 74;

export function CameraPath({ getProgress }: { getProgress: () => number }) {
  const { scene } = useGLTF(WAREHOUSE_URL, DRACO_PATH);
  const look = useRef(new Vector3());

  const path = useMemo(() => {
    scene.updateMatrixWorld(true);
    const stops = tour.stations.flatMap<CameraStop>((station) => {
      const position = scene.getObjectByName(station.camera.target);
      const target = scene.getObjectByName(station.camera.look);
      // Stations that are not modelled yet are skipped.
      if (!position || !target) return [];
      return [
        {
          range: station.range,
          position: position.getWorldPosition(new Vector3()),
          look: target.getWorldPosition(new Vector3()),
        },
      ];
    });
    return createCameraPath(stops);
  }, [scene]);

  useFrame(({ camera, size }) => {
    path.sample(getProgress(), camera.position, look.current);
    camera.lookAt(look.current);
    const fov = size.width < size.height ? PORTRAIT_FOV : LANDSCAPE_FOV;
    if (camera instanceof PerspectiveCamera && camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
