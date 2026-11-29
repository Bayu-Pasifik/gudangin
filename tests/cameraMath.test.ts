import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Vector3 } from 'three';
import { ARRIVAL } from '../src/data/stationIndex.ts';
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
  assert.equal(stops.length, tour.stations.length, 'every station must be in the GLB');
  const path = createCameraPath(stops);
  const position = new Vector3();
  const look = new Vector3();
  const previous = new Vector3();
  path.sample(0, previous, look);
  let largestStep = 0;
  for (let i = 1; i <= 2000; i += 1) {
    path.sample(i / 2000, position, look);
    // The final fly-up covers far more ground than the walk through the aisle.
    const flying = i / 2000 > tour.stations.at(-2)!.range[0];
    largestStep = Math.max(largestStep, position.distanceTo(previous) / (flying ? 6 : 1));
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

test('jumping to a station lands while the camera is still there', () => {
  const path = createCameraPath(stops);
  const position = new Vector3();
  const look = new Vector3();
  // The first and last station have their own jump targets (0 and 1).
  for (const stop of stops.slice(1, -1)) {
    const [from, to] = stop.range;
    path.sample(from + (to - from) * ARRIVAL, position, look);
    const off = position.distanceTo(stop.position);
    assert.ok(off < 1, `${off} m away at range ${stop.range}`);
  }
});

test('camera stays inside doors and aisle until it flies up', () => {
  const path = createCameraPath(stops);
  const position = new Vector3();
  const look = new Vector3();
  // three.js z of the walls the camera crosses, with half width and height of their opening.
  const doors = [
    { z: 0, halfWidth: 2.2, height: 3.7 },
    { z: -45, halfWidth: 1.9, height: 3.0 },
    { z: -55, halfWidth: 1.9, height: 3.0 },
  ];
  const [from, to] = tour.stations.at(-2)!.range;
  // Past the middle of the loading station the camera starts to leave the building.
  const flightFrom = (from + to) / 2 + 0.015;
  for (let i = 0; i <= 4000; i += 1) {
    const progress = i / 4000;
    path.sample(progress, position, look);
    const at = `at ${progress}: ${position.toArray().map((v) => v.toFixed(2))}`;
    if (progress < flightFrom) assert.ok(Math.abs(position.x) < 2.6, `leaves aisle ${at}`);
    for (const door of doors) {
      // Above 5.5 m the camera is flying over every wall.
      if (Math.abs(position.z - door.z) < 0.4 && position.y < 5.5) {
        const inside = Math.abs(position.x) < door.halfWidth && position.y < door.height;
        assert.ok(inside, `hits wall ${at}`);
      }
    }
  }
});
