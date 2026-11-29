import { useSyncExternalStore } from 'react';
import { dataSource } from '../sim';
import type { Snapshot } from '../sim/DataSource';

/** Re-renders only the caller, and only when the selected value changes. */
export function useLiveData<T>(select: (snapshot: Snapshot) => T): T {
  return useSyncExternalStore(dataSource.subscribe, () => select(dataSource.getSnapshot()));
}
