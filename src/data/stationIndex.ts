import type { Station } from './types';

/** Progress at which station `index` takes over: halfway through the gap before it. */
export const boundaryBefore = (stations: Station[], index: number) =>
  (stations[index - 1].range[1] + stations[index].range[0]) / 2;

/**
 * Point inside a range where a station is complete: every panel moment has finished and
 * the camera has not left yet. Used when jumping to a station.
 */
export const ARRIVAL = 0.65;

export function stationIndexAt(stations: Station[], progress: number): number {
  let index = 0;
  // A loop, not findLastIndex: iOS below 15.4 lacks it.
  for (let i = 1; i < stations.length; i += 1) {
    if (progress >= boundaryBefore(stations, i)) index = i;
  }
  return index;
}
