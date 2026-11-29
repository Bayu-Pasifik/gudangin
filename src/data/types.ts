export type Range = [from: number, to: number];

export type MetricSim =
  { type: 'counter'; perHour: number } | { type: 'gauge'; min: number; max: number; step: number };

export interface Metric {
  key: string;
  label: string;
  unit?: string;
  base: number;
  decimals?: number;
  sim: MetricSim;
}

/** Reuses a metric defined by an earlier station. */
export interface MetricRef {
  key: string;
  ref: true;
}

export interface Station {
  id: string;
  title: string;
  /** Scroll progress (0-1) during which this station is active. */
  range: Range;
  /** Names of the empties in the GLB: camera position and point looked at. */
  camera: { target: string; look: string };
  text: string;
  details: string[];
  metrics: Array<Metric | MetricRef>;
  /** Live list shown under the metrics. */
  feed?: 'events' | 'orders';
  interlude: string;
}

export interface ServicePackage {
  id: string;
  name: string;
  price: string;
  includes: string[];
}

export type EventType = 'scan' | 'loading' | 'inbound' | 'packed' | 'alert';

export interface TourData {
  site: { brand: string; tagline: string; whatsapp: string; whatsappMessage: string };
  ui: Record<
    | 'startTour'
    | 'whatsappCta'
    | 'stationLabel'
    | 'simulationLabel'
    | 'trackingLabel'
    | 'trackingPlaceholder'
    | 'trackingButton'
    | 'trackingInvalid'
    | 'loading'
    | 'railLabel'
    | 'eventLabel'
    | 'packagesTitle'
    | 'ordersTitle'
    | 'trackingStatus'
    | 'startOver'
    | 'packagesNote'
    | 'packageCta'
    | 'packageMessage',
    string
  >;
  stations: Station[];
  packages: ServicePackage[];
  tracking: { pattern: string; statuses: string[] };
  simulation: { seed: number; events: Array<{ type: EventType; text: string }> };
}
