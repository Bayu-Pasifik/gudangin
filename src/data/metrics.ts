import type { Metric, MetricRef, Station } from './types';

export const isMetric = (metric: Metric | MetricRef): metric is Metric => !('ref' in metric);

export const definedMetrics = (stations: Station[]): Metric[] =>
  stations.flatMap((station) => station.metrics.filter(isMetric));

/** Replaces references with the metric they point to. */
export function resolveMetrics(station: Station, stations: Station[]): Metric[] {
  const byKey = new Map(definedMetrics(stations).map((metric) => [metric.key, metric]));
  return station.metrics.flatMap((metric) => byKey.get(metric.key) ?? []);
}
