import { tour } from '../data/tour';
import { useStation } from '../hooks/useStation';
import './Minimap.css';

interface Props {
  getProgress: () => number;
  onSelect: (index: number) => void;
}

export function Minimap({ getProgress, onSelect }: Props) {
  const active = useStation(tour.stations, getProgress);

  return (
    <nav className="rail" aria-label={tour.ui.railLabel}>
      <ol className="rail__list">
        {tour.stations.map((station, index) => (
          <li key={station.id}>
            <button
              type="button"
              className="rail__button"
              aria-current={index === active ? 'step' : undefined}
              aria-label={station.title}
              onClick={() => onSelect(index)}
            >
              <span className="rail__name" aria-hidden="true">
                {station.title}
              </span>
              <span className="rail__dot" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
