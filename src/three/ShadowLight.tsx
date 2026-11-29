import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { DirectionalLight, Vector3 } from 'three';

/** Half size of the shadowed square around the camera focus. */
const SHADOW_REACH = 14;

/** Key light that travels with the camera focus so one small shadow map is enough. */
export function ShadowLight({ target, shadows }: { target: Vector3; shadows: boolean }) {
  const light = useRef<DirectionalLight>(null);

  useFrame(({ scene }) => {
    const current = light.current;
    if (!current) return;
    // The target has to be in the scene for its matrix to update.
    if (!current.target.parent) scene.add(current.target);
    current.target.position.copy(target);
    current.position.set(target.x + 6, target.y + 14, target.z + 8);
  });

  return (
    <directionalLight
      ref={light}
      intensity={1.4}
      castShadow={shadows}
      shadow-mapSize={[1024, 1024]}
      shadow-radius={4}
      shadow-bias={-0.0004}
      shadow-normalBias={0.03}
      shadow-camera-left={-SHADOW_REACH}
      shadow-camera-right={SHADOW_REACH}
      shadow-camera-top={SHADOW_REACH}
      shadow-camera-bottom={-SHADOW_REACH}
      shadow-camera-far={50}
    />
  );
}
