import type { EventType } from '../data/types';

export interface SimEvent {
  id: number;
  type: EventType;
  text: string;
}

export interface Order {
  code: string;
  status: string;
}

export interface Snapshot {
  metrics: Readonly<Record<string, number>>;
  /** Newest first. */
  events: readonly SimEvent[];
  orders: readonly Order[];
}

/** Everything the UI knows about live data. Swap the implementation to go real. */
export interface DataSource {
  readonly isSimulated: boolean;
  subscribe(callback: (snapshot: Snapshot) => void): () => void;
  getSnapshot(): Snapshot;
  /** Status of a tracking code, or null when the code has the wrong format. */
  track(code: string): string | null;
}
