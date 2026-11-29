import { useRef, type ReactNode } from 'react';
import { tour } from '../data/tour';
import type { Station } from '../data/types';
import { useStationMoments } from '../hooks/useStationMoments';
import { StationContent } from './StationContent';

interface Props {
  station: Station;
  index: number;
  timeline: gsap.core.Timeline;
  children?: ReactNode;
}

export function StationPanel({ station, index, timeline, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  const first = index === 0;
  const last = index === tour.stations.length - 1;
  useStationMoments(ref, timeline, station.range, { enter: !first, exit: !last });
  // Panels alternate sides; the last one stays left, clear of the overview shot.
  const side = last || index % 2 === 0 ? 'left' : 'right';

  return (
    <section
      ref={ref}
      className={`panel panel--${side}${first ? ' panel--hero' : ''}`}
      aria-labelledby={`title-${station.id}`}
    >
      <StationContent station={station} index={index}>
        {children}
      </StationContent>
    </section>
  );
}
