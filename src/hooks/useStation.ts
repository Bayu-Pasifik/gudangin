import { gsap } from 'gsap';
import { useEffect, useState } from 'react';
import { stationIndexAt } from '../data/stationIndex';
import type { Station } from '../data/types';

/** Index of the station the visitor is at. Re-renders only when it changes. */
export function useStation(stations: Station[], getProgress: () => number): number {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const update = () => setActive(stationIndexAt(stations, getProgress()));
    gsap.ticker.add(update);
    return () => gsap.ticker.remove(update);
  }, [stations, getProgress]);

  return active;
}
