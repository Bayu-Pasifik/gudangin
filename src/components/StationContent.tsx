import type { ReactNode } from 'react';
import { resolveMetrics } from '../data/metrics';
import { tour } from '../data/tour';
import type { Station } from '../data/types';
import { dataSource } from '../sim';
import { Feed } from './Feed';
import { MetricCard } from './MetricCard';
import './StationPanel.css';

interface Props {
  station: Station;
  index: number;
  children?: ReactNode;
}

/** Text, metrics and feed of one station, shared by the 3D tour and the 2D fallback. */
export function StationContent({ station, index, children }: Props) {
  const first = index === 0;
  const metrics = resolveMetrics(station, tour.stations);
  const Title = first ? 'h1' : 'h2';

  return (
    <>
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
    </>
  );
}
