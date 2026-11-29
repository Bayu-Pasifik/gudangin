import { Mesh } from 'three';
import type { WarehouseGraph } from './instancing';

/** Only the main objects cast shadows; racks and boxes are too many to be worth it. */
const CASTERS = /^(moving_|forklift_|truck_|scanner_gate|scan_desk|conveyor_|packing_)/;
const RECEIVERS = /^floor_/;

export function applyShadows(graph: WarehouseGraph, enabled: boolean) {
  graph.root.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    const node: string = object.userData.node ?? object.name;
    object.castShadow = enabled && CASTERS.test(node);
    object.receiveShadow = enabled && RECEIVERS.test(node);
  });
}
