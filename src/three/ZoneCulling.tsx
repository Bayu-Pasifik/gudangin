import { useFrame } from '@react-three/fiber';
import { Fog, type Group } from 'three';
import { zoneVisible } from './culling';
import { ZONE_LENGTH } from './instancing';

/** Hides zones the fog already swallows. In the overview the fog retreats and all return. */
export function ZoneCulling({ zones }: { zones: Map<number, Group> }) {
  useFrame(({ camera, scene }) => {
    const reach = scene.fog instanceof Fog ? scene.fog.far : Infinity;
    zones.forEach((group, zone) => {
      group.visible = zoneVisible(zone, ZONE_LENGTH, camera.position.z, reach);
    });
  });
  return null;
}
