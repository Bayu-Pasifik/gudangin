import { definedMetrics } from '../data/metrics.ts';
import type { Metric, TourData } from '../data/types';
import type { DataSource, SimEvent, Snapshot } from './DataSource';
import { createOrderBook } from './orders.ts';
import { createRng } from './rng.ts';

const TICK_MS = 1000;
const EVENT_LIMIT = 3;
const ORDER_EVERY_TICKS = 2;
const GAUGE_MOVE_CHANCE = 0.35;

type SimulatorData = Pick<TourData, 'stations' | 'simulation' | 'tracking'>;

export function createSimulator(data: SimulatorData): DataSource {
  const rng = createRng(data.simulation.seed);
  const metrics = definedMetrics(data.stations);
  const orders = createOrderBook(data.tracking.statuses, rng);
  const listeners = new Set<(snapshot: Snapshot) => void>();
  const pattern = new RegExp(data.tracking.pattern);
  let timer: ReturnType<typeof setInterval> | undefined;
  let tick = 0;
  let eventId = 0;
  let nextEventTick = 1;

  const nextEvent = (): SimEvent => {
    const { events } = data.simulation;
    eventId += 1;
    return { id: eventId, ...events[Math.floor(rng() * events.length)] };
  };

  let snapshot: Snapshot = {
    metrics: Object.fromEntries(metrics.map((m) => [m.key, m.base])),
    events: [nextEvent()],
    orders: orders.list(),
  };

  function nextValue(metric: Metric, previous: number): number {
    const { sim } = metric;
    if (sim.type === 'counter') return metric.base + Math.floor((tick * sim.perHour) / 3600);
    if (rng() > GAUGE_MOVE_CHANCE) return previous;
    const moved = previous + (rng() < 0.5 ? -sim.step : sim.step);
    const bounded = Math.min(sim.max, Math.max(sim.min, moved));
    // Rounding stops floating point drift such as 99.60000000000001.
    return Number(bounded.toFixed(metric.decimals ?? 0));
  }

  function advance() {
    tick += 1;
    let { events } = snapshot;
    if (tick >= nextEventTick) {
      events = [nextEvent(), ...events].slice(0, EVENT_LIMIT);
      nextEventTick = tick + 3 + Math.floor(rng() * 4);
    }
    snapshot = {
      metrics: Object.fromEntries(
        metrics.map((m) => [m.key, nextValue(m, snapshot.metrics[m.key])]),
      ),
      events,
      orders: tick % ORDER_EVERY_TICKS === 0 ? orders.advance() : snapshot.orders,
    };
    listeners.forEach((listener) => listener(snapshot));
  }

  return {
    isSimulated: true,
    getSnapshot: () => snapshot,
    subscribe(callback) {
      listeners.add(callback);
      timer ??= setInterval(advance, TICK_MS);
      return () => {
        listeners.delete(callback);
        if (listeners.size === 0) {
          clearInterval(timer);
          timer = undefined;
        }
      };
    },
    track(input) {
      const code = input.trim().toUpperCase();
      if (!pattern.test(code)) return null;
      const sum = [...code].reduce((total, char) => total * 31 + char.charCodeAt(0), 7);
      const { statuses } = data.tracking;
      return statuses[Math.abs(sum % statuses.length)];
    },
  };
}
