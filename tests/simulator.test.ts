import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mock, test } from 'node:test';
import { formatNumber, whatsappUrl } from '../src/data/format.ts';
import { definedMetrics } from '../src/data/metrics.ts';
import type { TourData } from '../src/data/types.ts';
import type { Snapshot } from '../src/sim/DataSource.ts';
import { createSimulator } from '../src/sim/simulator.ts';

const tour: TourData = JSON.parse(readFileSync('src/data/tour.json', 'utf8'));

function run(seconds: number): Snapshot[] {
  mock.timers.enable({ apis: ['setInterval'] });
  const seen: Snapshot[] = [];
  const stop = createSimulator(tour).subscribe((snapshot) => seen.push(snapshot));
  for (let i = 0; i < seconds; i += 1) mock.timers.tick(1000);
  stop();
  mock.timers.reset();
  return seen;
}

test('publishes once per second', () => {
  assert.equal(run(30).length, 30);
});

test('is deterministic for a seed', () => {
  assert.deepEqual(run(120), run(120));
});

test('counters only grow and gauges stay in bounds', () => {
  const seen = run(3600);
  for (const metric of definedMetrics(tour.stations)) {
    let previous = metric.base;
    for (const snapshot of seen) {
      const value = snapshot.metrics[metric.key];
      if (metric.sim.type === 'counter') assert.ok(value >= previous, metric.key);
      else assert.ok(value >= metric.sim.min && value <= metric.sim.max, `${metric.key} ${value}`);
      previous = value;
    }
    if (metric.sim.type === 'counter') {
      assert.equal(previous, metric.base + metric.sim.perHour, metric.key);
    }
  }
});

test('keeps short event and order lists that change over time', () => {
  const seen = run(300);
  assert.ok(seen.every((s) => s.events.length <= 3 && s.orders.length === 4));
  assert.ok(seen.every((s) => new Set(s.orders.map((o) => o.code)).size === 4));
  assert.ok(seen.at(-1)!.events[0].id > 10);
  assert.notDeepEqual(seen[0].orders, seen.at(-1)!.orders);
});

test('stops the timer after the last subscriber leaves', () => {
  mock.timers.enable({ apis: ['setInterval'] });
  const source = createSimulator(tour);
  let calls = 0;
  const stop = source.subscribe(() => (calls += 1));
  mock.timers.tick(1000);
  stop();
  mock.timers.tick(5000);
  assert.equal(calls, 1);
  mock.timers.reset();
});

test('tracks only well formed codes, always with the same answer', () => {
  const source = createSimulator(tour);
  assert.equal(source.track('ABC'), null);
  assert.equal(source.track('GDG-12345'), null);
  const status = source.track('gdg-102938 ');
  assert.ok(status && tour.tracking.statuses.includes(status));
  assert.equal(source.track('GDG-102938'), status);
});

test('formats numbers in Indonesian and encodes the WhatsApp message', () => {
  assert.equal(formatNumber(1240), '1.240');
  assert.equal(formatNumber(99.6, 1), '99,6');
  assert.equal(whatsappUrl('628', 'Halo, [SKU]?'), 'https://wa.me/628?text=Halo%2C%20%5BSKU%5D%3F');
});
