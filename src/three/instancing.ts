import { Box3, Group, InstancedMesh, Mesh, Vector3, type Object3D } from 'three';

/** Length of one slice of the corridor; used for batching and culling. */
export const ZONE_LENGTH = 16;
const DYNAMIC_NAME = /^(moving_|forklift_|truck_)/;
const MIN_INSTANCES = 4;

export interface WarehouseGraph {
  root: Group;
  zones: Map<number, Group>;
  /** Animated objects, copied so the cached GLTF stays untouched. */
  dynamic: Map<string, Object3D>;
  dispose(): void;
}

/** Batches repeated static meshes into InstancedMesh, one batch per corridor zone. */
export function buildWarehouse(source: Object3D): WarehouseGraph {
  source.updateMatrixWorld(true);
  const root = new Group();
  const zones = new Map<number, Group>();
  const dynamic = new Map<string, Object3D>();
  const batches = new Map<string, { zone: number; meshes: Mesh[] }>();
  const instanced: InstancedMesh[] = [];
  const bounds = new Box3();
  const center = new Vector3();
  const nodeNames = new Map<Object3D, string>();

  const zoneGroup = (zone: number) => {
    let group = zones.get(zone);
    if (!group) {
      group = new Group();
      group.name = `zone_${zone}`;
      zones.set(zone, group);
      root.add(group);
    }
    return group;
  };

  const placeCopy = (mesh: Mesh, parent: Group) => {
    const copy = mesh.clone(false);
    // Multi-material nodes load as groups, so remember which node a mesh came from.
    copy.userData = { node: nodeNames.get(mesh) };
    mesh.matrixWorld.decompose(copy.position, copy.quaternion, copy.scale);
    parent.add(copy);
  };

  const visit = (object: Object3D, node: string) => {
    nodeNames.set(object, node);
    if (DYNAMIC_NAME.test(object.name)) {
      const copy = object.clone(true);
      copy.traverse((child) => (child.userData = { node: object.name }));
      dynamic.set(object.name, copy);
      root.add(copy);
      return;
    }
    if (object instanceof Mesh) {
      bounds.setFromObject(object);
      // Floor and walls span many zones, so they are never culled by zone.
      if (bounds.max.z - bounds.min.z > ZONE_LENGTH) {
        placeCopy(object, root);
      } else {
        // Merged meshes keep their origin at zero, so the zone comes from the geometry.
        const zone = Math.floor(-bounds.getCenter(center).z / ZONE_LENGTH);
        const material = Array.isArray(object.material) ? object.material[0] : object.material;
        const key = `${object.geometry.uuid}|${material.uuid}|${zone}`;
        const batch = batches.get(key) ?? { zone, meshes: [] };
        batch.meshes.push(object);
        batches.set(key, batch);
      }
    }
    object.children.forEach((child) => visit(child, node));
  };
  source.children.forEach((child) => visit(child, child.name));

  for (const { zone, meshes } of batches.values()) {
    const group = zoneGroup(zone);
    if (meshes.length < MIN_INSTANCES) {
      meshes.forEach((mesh) => placeCopy(mesh, group));
      continue;
    }
    const batch = new InstancedMesh(meshes[0].geometry, meshes[0].material, meshes.length);
    meshes.forEach((mesh, i) => batch.setMatrixAt(i, mesh.matrixWorld));
    batch.computeBoundingSphere();
    instanced.push(batch);
    group.add(batch);
  }

  return {
    root,
    zones,
    dynamic,
    // Geometry and materials belong to the GLTF cache; only instance buffers are ours.
    dispose: () => instanced.forEach((mesh) => mesh.dispose()),
  };
}
