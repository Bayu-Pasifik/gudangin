import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { stationIndexAt } from '../src/data/stationIndex.ts';
import type { Station } from '../src/data/types.ts';
import { zoneVisible } from '../src/three/culling.ts';
import { fadeAt, snapProgress } from '../src/three/reducedMotion.ts';

const { stations }: { stations: Station[] } = JSON.parse(
  readFileSync('src/data/tour.json', 'utf8'),
);

test('every station is the active one inside its own range', () => {
  stations.forEach((station, i) => {
    assert.equal(stationIndexAt(stations, station.range[0]), i);
    assert.equal(stationIndexAt(stations, station.range[1]), i);
  });
});

test('reduced motion holds one camera point per station', () => {
  const points = new Set<number>();
  for (let i = 0; i <= 1000; i += 1) points.add(snapProgress(stations, i / 1000));
  assert.equal(points.size, stations.length);
});

test('the camera only cuts while the scene is covered', () => {
  let previous = snapProgress(stations, 0);
  for (let i = 1; i <= 100_000; i += 1) {
    const progress = i / 100_000;
    const point = snapProgress(stations, progress);
    if (point !== previous) assert.ok(fadeAt(stations, progress) > 0.99, `cut at ${progress}`);
    previous = point;
  }
  for (const station of stations) {
    const middle = (station.range[0] + station.range[1]) / 2;
    assert.equal(fadeAt(stations, middle), 0);
  }
});

test('culls zones beyond the reach of the camera', () => {
  assert.equal(zoneVisible(0, 16, 0, 60), true);
  assert.equal(zoneVisible(3, 16, 0, 60), true);
  assert.equal(zoneVisible(5, 16, 0, 60), false);
  assert.equal(zoneVisible(0, 16, -100, 60), false);
  assert.equal(zoneVisible(7, 16, 0, 300), true);
});
