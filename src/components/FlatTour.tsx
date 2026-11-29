import { tour } from '../data/tour';
import { CTA } from './CTA';
import { Hero } from './Hero';
import { StationContent } from './StationContent';
import './FlatTour.css';

const goTo = (id: string) => document.getElementById(`station-${id}`)?.scrollIntoView();

/** The tour as a plain scrolling page for devices without WebGL 2. */
export function FlatTour() {
  const last = tour.stations.length - 1;

  return (
    <div className="flat">
      {tour.stations.map((station, index) => (
        <div key={station.id} id={`station-${station.id}`} className="flat__step">
          <section
            className={`panel${index === 0 ? ' panel--hero' : ''}`}
            aria-labelledby={`title-${station.id}`}
          >
            <StationContent station={station} index={index}>
              {index === 0 && <Hero onStart={() => goTo(tour.stations[1].id)} />}
              {index === last && (
                <div className="actions">
                  <CTA />
                </div>
              )}
            </StationContent>
          </section>
          {index < last && station.interlude && (
            <p className="flat__interlude">{station.interlude}</p>
          )}
        </div>
      ))}
    </div>
  );
}
