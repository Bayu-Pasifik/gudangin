import { gsap } from 'gsap';
import { useEffect, useRef } from 'react';
import { tour } from '../data/tour';
import { fadeAt } from '../three/reducedMotion';

/** Reduced motion: covers the scene while the camera cuts to the next station. */
export function SceneFade({ getProgress }: { getProgress: () => number }) {
  const cover = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => {
      if (cover.current) {
        cover.current.style.opacity = String(fadeAt(tour.stations, getProgress()));
      }
    };
    gsap.ticker.add(update);
    return () => gsap.ticker.remove(update);
  }, [getProgress]);

  return <div ref={cover} className="tour__fade" aria-hidden="true" />;
}
