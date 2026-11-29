import { gsap } from 'gsap';
import { useEffect, useState } from 'react';
import type { Station } from '../data/types';

/** Index of the station the visitor is at. Re-renders only when it changes. */
export function useStation(stations: Station[], getProgress: () => number): number {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const update = () => {
      const progress = getProgress();
      // A station becomes active halfway through the gap before it.
      let index = 0;
      // Not findLastIndex: iOS below 15.4 lacks it.
      for (let i = 1; i < stations.length; i += 1) {
        if (progress >= (stations[i - 1].range[1] + stations[i].range[0]) / 2) index = i;
      }
      setActive(index);
    };
    gsap.ticker.add(update);
    return () => gsap.ticker.remove(update);
  }, [stations, getProgress]);

  return active;
}
