import { useRef, type ReactNode } from 'react';
import { resolveMetrics } from '../data/metrics';
import { tour } from '../data/tour';
import type { Station } from '../data/types';
import { useStationMoments } from '../hooks/useStationMoments';
import { dataSource } from '../sim';
import { Feed } from './Feed';
import { MetricCard } from './MetricCard';
import './StationPanel.css';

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

  const metrics = resolveMetrics(station, tour.stations);
  const Title = first ? 'h1' : 'h2';
  // Panels alternate sides; the last one stays left, clear of the overview shot.
  const side = last || index % 2 === 0 ? 'left' : 'right';

  return (
    <section
      ref={ref}
      className={`panel panel--${side}${first ? ' panel--hero' : ''}`}
      aria-labelledby={`title-${station.id}`}
    >
      {!first && (
        <p className="panel__eyebrow">
          {tour.ui.stationLabel} {String(index).padStart(2, '0')}
        </p>
      )}
      <Title className="panel__title" id={`title-${station.id}`}>
        {station.title}
      </Title>
      <p className="panel__text">{station.text}</p>
      {station.details.length > 0 && (
        <ul className="panel__details">
          {station.details.map((detail) => (
            <li key={detail} data-moment="detail">
              {detail}
            </li>
          ))}
        </ul>
      )}
      {metrics.length > 0 && (
        <ul className="metrics">
          {metrics.map((metric) => (
            <MetricCard key={metric.key} metric={metric} />
          ))}
        </ul>
      )}
      {station.feed && <Feed kind={station.feed} />}
      {children}
      {dataSource.isSimulated && (first || metrics.length > 0) && (
        <p className="panel__badge">{tour.ui.simulationLabel}</p>
      )}
    </section>
  );
}
