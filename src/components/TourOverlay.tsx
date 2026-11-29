import { tour } from '../data/tour';
import type { Range } from '../data/types';
import { CTA } from './CTA';
import { Hero } from './Hero';
import { Interlude } from './Interlude';
import { Minimap } from './Minimap';
import { StationPanel } from './StationPanel';

/** How far an interlude reaches into the stations on both sides of a gap. */
const INTERLUDE_OVERLAP = 0.008;
/** Point inside a range where all moments of a station are visible. */
const ARRIVAL = 0.75;

const INTERLUDES = tour.stations.slice(0, -1).map((station, i) => ({
  id: station.id,
  text: station.interlude,
  range: [
    station.range[1] - INTERLUDE_OVERLAP,
    tour.stations[i + 1].range[0] + INTERLUDE_OVERLAP,
  ] as Range,
}));

interface Props {
  timeline: gsap.core.Timeline;
  getProgress: () => number;
  scrollToProgress: (progress: number) => void;
}

export function TourOverlay({ timeline, getProgress, scrollToProgress }: Props) {
  const last = tour.stations.length - 1;

  function goTo(index: number) {
    const [from, to] = tour.stations[index].range;
    if (index === 0) scrollToProgress(0);
    else scrollToProgress(index === last ? 1 : from + (to - from) * ARRIVAL);
  }

  return (
    <div className="tour__overlay">
      {tour.stations.map((station, index) => (
        <StationPanel key={station.id} station={station} index={index} timeline={timeline}>
          {index === 0 && <Hero onStart={() => goTo(1)} />}
          {index === last && (
            <div className="actions" data-moment="metric">
              <CTA />
              <button className="button button--ghost" type="button" onClick={() => goTo(0)}>
                {tour.ui.startOver}
              </button>
            </div>
          )}
        </StationPanel>
      ))}
      {INTERLUDES.filter((item) => item.text).map((item) => (
        <Interlude key={item.id} text={item.text} range={item.range} timeline={timeline} />
      ))}
      <Minimap getProgress={getProgress} onSelect={goTo} />
    </div>
  );
}
