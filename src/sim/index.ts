import { tour } from '../data/tour';
import type { DataSource } from './DataSource';
import { createSimulator } from './simulator';

/** The one place to replace when real data (Sheets, API, WebSocket) arrives. */
export const dataSource: DataSource = createSimulator(tour);
