import { useFrame } from '@react-three/fiber';
import { useMemo } from 'react';
import type { Object3D } from 'three';
import { tour } from '../data/tour';
import { arrivingZ, beltZ, departingZ, forkliftZ } from './propMotion';

const BELT_SPEED = 0.5;
/** Belt start and length along the corridor, matching blender/stations.py and zones.py. */
const BELTS = { moving_scan_: [13.2, 9.6], moving_sort_: [88.4, 15.2] } as const;

/** full: everything moves; light (mobile): no forklift; off: reduced motion. */
export type Motion = 'full' | 'light' | 'off';

const range = (id: string) => tour.stations.find((station) => station.id === id)?.range ?? [0, 1];

interface Props {
  dynamic: Map<string, Object3D>;
  getProgress: () => number;
  motion: Motion;
}

export function AnimatedProps({ dynamic, getProgress, motion }: Props) {
  const parts = useMemo(() => {
    const parcels = Object.entries(BELTS).flatMap(([prefix, [start, length]]) =>
      [...dynamic]
        .filter(([name]) => name.startsWith(prefix))
        .map(([, object]) => ({ object, home: object.position.z, start, length })),
    );
    const find = (name: string) => {
      const object = dynamic.get(name);
      return object && { object, home: object.position.z };
    };
    return {
      parcels,
      forklift: find('forklift_01'),
      truckIn: find('truck_in'),
      truckOut: find('truck_out'),
    };
  }, [dynamic]);

  useFrame(({ clock }) => {
    // Reduced motion leaves every prop where the model placed it.
    if (motion === 'off') return;
    const seconds = clock.elapsedTime;
    const progress = getProgress();
    for (const { object, home, start, length } of parts.parcels) {
      object.position.z = beltZ(home, start, length, seconds * BELT_SPEED);
    }
    const { forklift, truckIn, truckOut } = parts;
    if (forklift && motion === 'full')
      forklift.object.position.z = forkliftZ(forklift.home, seconds);
    if (truckIn) {
      truckIn.object.position.z = arrivingZ(truckIn.home, progress, range('dock')[0]);
    }
    if (truckOut) {
      const [from, to] = range('loading');
      const leave = from + (to - from) * 0.6;
      truckOut.object.position.z = departingZ(truckOut.home, progress, leave, to + 0.01);
    }
  });

  return null;
}
