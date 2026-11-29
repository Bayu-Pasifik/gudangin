import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useState } from 'react';
import { Fog, PerspectiveCamera, Vector3 } from 'three';
import { tour } from '../data/tour';
import { createCameraPath, type CameraStop } from './cameraMath';
import { DRACO_PATH, WAREHOUSE_URL } from './dracoConfig';
import { smoothstep } from './propMotion';
import { snapProgress } from './reducedMotion';
import { ShadowLight } from './ShadowLight';
import { StationLight } from './StationLight';

const LANDSCAPE_FOV = 55;
// Portrait screens need a wider vertical angle to keep the station in frame.
const PORTRAIT_FOV = 74;
/** Portrait overview looks along the corridor so the long building fits the tall screen. */
const PORTRAIT_OVERVIEW = new Vector3(-14, 95, 40);
/** How far the picture moves up in the overview, so the panel does not cover the building. */
const LIFT = { portrait: 0.22, landscape: 0.14 };
export const FOG_NEAR = 22;
export const FOG_FAR = 60;
/** Beyond this camera-to-focus distance the fog retreats so the overview stays visible. */
const CLOSE_DISTANCE = 15;

interface Props {
  getProgress: () => number;
  /** Reduced motion: cut between stations instead of walking. */
  still: boolean;
  shadows: boolean;
}

export function CameraPath({ getProgress, still, shadows }: Props) {
  const { scene } = useGLTF(WAREHOUSE_URL, DRACO_PATH);
  const [look] = useState(() => new Vector3());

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

  useFrame(({ camera, size, scene: world }) => {
    const progress = still ? snapProgress(tour.stations, getProgress()) : getProgress();
    const portrait = size.width < size.height;
    path.sample(progress, camera.position, look);

    const flightStart = tour.stations[tour.stations.length - 2].range[1];
    const flightEnd = tour.stations[tour.stations.length - 1].range[0];
    const overview = smoothstep((progress - flightStart) / (flightEnd - flightStart));
    if (portrait) camera.position.lerp(PORTRAIT_OVERVIEW, overview);
    camera.lookAt(look);

    if (world.fog instanceof Fog) {
      const extra = Math.max(0, camera.position.distanceTo(look) - CLOSE_DISTANCE);
      world.fog.near = FOG_NEAR + extra;
      world.fog.far = FOG_FAR + extra * 1.8;
    }
    const fov = portrait ? PORTRAIT_FOV : LANDSCAPE_FOV;
    if (!(camera instanceof PerspectiveCamera)) return;
    const lift = overview * (portrait ? LIFT.portrait : LIFT.landscape) * size.height;
    if (camera.fov !== fov || (camera.view?.offsetY ?? 0) !== lift) {
      camera.fov = fov;
      // Also updates the projection matrix.
      camera.setViewOffset(size.width, size.height, 0, lift, size.width, size.height);
    }
  });

  return (
    <>
      <ShadowLight target={look} shadows={shadows} />
      <StationLight target={look} getProgress={getProgress} />
    </>
  );
}
