import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BoxGeometry, Group, InstancedMesh, Mesh, MeshBasicMaterial } from 'three';
import { buildWarehouse } from '../src/three/instancing.ts';
import { arrivingZ, beltZ, departingZ } from '../src/three/propMotion.ts';

function sample() {
  const scene = new Group();
  const geometry = new BoxGeometry(1, 1, 1);
  const material = new MeshBasicMaterial();
  const add = (name: string, z: number, shared = geometry) => {
    const mesh = new Mesh(shared, material);
    mesh.name = name;
    mesh.position.z = z;
    scene.add(mesh);
  };
  for (let i = 0; i < 6; i += 1) add(`box_${i}`, -2 - i);
  for (let i = 0; i < 5; i += 1) add(`box_far_${i}`, -34 - i);
  add('forklift_01', -66);
  add('floor_main', -50, new BoxGeometry(1, 1, 100));
  return scene;
}

test('repeated meshes become one instanced batch per zone', () => {
  const source = sample();
  const graph = buildWarehouse(source);
  const batches = [...graph.zones.values()].flatMap((zone) => zone.children);
  assert.equal(batches.length, 2);
  assert.ok(batches.every((child) => child instanceof InstancedMesh));
  assert.deepEqual(batches.map((child) => (child as InstancedMesh).count).sort(), [5, 6]);
  // The cached source must stay as it was.
  assert.equal(source.children.length, 13);
});

test('animated and oversized objects are not batched', () => {
  const graph = buildWarehouse(sample());
  assert.deepEqual([...graph.dynamic.keys()], ['forklift_01']);
  assert.ok(graph.root.children.some((child) => child.name === 'floor_main'));
});

test('parcels wrap around the belt', () => {
  for (let travelled = 0; travelled < 40; travelled += 0.3) {
    const z = beltZ(-15, 13, 10, travelled);
    assert.ok(z <= -13 && z >= -23, `outside belt: ${z}`);
  }
  assert.equal(beltZ(-15, 13, 10, 10), -15);
});

test('trucks arrive and leave with the scroll progress', () => {
  assert.equal(arrivingZ(1, 0, 0.09), 7);
  assert.equal(arrivingZ(1, 0.2, 0.09), 1);
  assert.equal(departingZ(-119, 0.5, 0.86, 0.91), -119);
  assert.equal(departingZ(-119, 0.95, 0.86, 0.91), -133);
});

test('merged meshes are zoned by where their geometry is, not by their origin', () => {
  const scene = new Group();
  // Like packing_tables in the GLB: origin at zero, vertices far down the corridor.
  const merged = new Mesh(new BoxGeometry(2, 2, 6).translate(0, 0, -80), new MeshBasicMaterial());
  merged.name = 'packing_tables';
  scene.add(merged);
  const graph = buildWarehouse(scene);
  assert.deepEqual([...graph.zones.keys()], [5]);
});
