import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Vector3 } from 'three';
import type { Station } from '../src/data/types.ts';
import { createCameraPath, monotoneCurve } from '../src/three/cameraMath.ts';

const tour: { stations: Station[] } = JSON.parse(readFileSync('src/data/tour.json', 'utf8'));
const glb = readFileSync('public/models/warehouse.glb');
const gltf: { nodes: Array<{ name: string; translation?: [number, number, number] }> } = JSON.parse(
  glb.subarray(20, 20 + glb.readUInt32LE(12)).toString('utf8'),
);
const point = (name: string) => {
  const node = gltf.nodes.find((n) => n.name === name);
  return node && new Vector3(...(node.translation ?? [0, 0, 0]));
};
const stops = tour.stations.flatMap((station) => {
  const position = point(station.camera.target);
  const look = point(station.camera.look);
  return position && look ? [{ range: station.range, position, look }] : [];
});

test('progress mapping is monotone and clamped', () => {
  const curve = monotoneCurve([0, 0.2, 0.3, 1], [0, 0.1, 0.8, 1]);
  let previous = curve(-1);
  assert.equal(previous, 0);
  for (let i = 0; i <= 1000; i += 1) {
    const value = curve(i / 1000);
    assert.ok(value >= previous - 1e-12, `runs backwards at ${i / 1000}`);
    previous = value;
  }
  assert.equal(curve(2), 1);
});

test('camera travels the modelled stations without jumps', () => {
  assert.ok(stops.length >= 3, 'hero, dock and scan must be in the GLB');
  const path = createCameraPath(stops);
  const position = new Vector3();
  const look = new Vector3();
  const previous = new Vector3();
  path.sample(0, previous, look);
  let largestStep = 0;
  for (let i = 1; i <= 2000; i += 1) {
    path.sample(i / 2000, position, look);
    largestStep = Math.max(largestStep, position.distanceTo(previous));
    // three.js forward is -Z: the camera must keep looking ahead.
    assert.ok(look.z < position.z, `looks backwards at ${i / 2000}`);
    previous.copy(position);
  }
  assert.ok(largestStep < 0.2, `largest step ${largestStep}`);
});

test('camera sits near each station at the middle of its range', () => {
  const path = createCameraPath(stops);
  const position = new Vector3();
  const look = new Vector3();
  for (const stop of stops) {
    path.sample((stop.range[0] + stop.range[1]) / 2, position, look);
    assert.ok(
      position.distanceTo(stop.position) < 1,
      `off by ${position.distanceTo(stop.position)}`,
    );
  }
});

test('camera passes through the open dock door', () => {
  const path = createCameraPath(stops);
  const position = new Vector3();
  const look = new Vector3();
  for (let i = 0; i <= 2000; i += 1) {
    path.sample(i / 2000, position, look);
    if (Math.abs(position.z) < 0.4) {
      assert.ok(
        Math.abs(position.x) < 2.2 && position.y < 3.7,
        `hits wall at ${position.toArray()}`,
      );
    }
  }
});
