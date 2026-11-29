import { boundaryBefore, stationIndexAt } from '../data/stationIndex.ts';
import type { Station } from '../data/types';

/** Half length, in progress, of the fade that hides the camera cut between stations. */
const FADE = 0.012;

/** Camera progress for reduced motion: it stands still at one point per station. */
export function snapProgress(stations: Station[], progress: number): number {
  const index = stationIndexAt(stations, progress);
  if (index === 0) return 0;
  if (index === stations.length - 1) return 1;
  const [from, to] = stations[index].range;
  return (from + to) / 2;
}

/** Opacity of the cover over the scene: fully opaque exactly when the camera cuts. */
export function fadeAt(stations: Station[], progress: number): number {
  let nearest = Infinity;
  for (let i = 1; i < stations.length; i += 1) {
    nearest = Math.min(nearest, Math.abs(progress - boundaryBefore(stations, i)));
  }
  return Math.max(0, 1 - nearest / FADE);
}
