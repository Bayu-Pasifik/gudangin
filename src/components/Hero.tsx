import { tour } from '../data/tour';
import { CTA } from './CTA';
import { TrackingForm } from './TrackingForm';

/** Extra content of the first panel: start button, WhatsApp and sample tracking. */
export function Hero({ onStart }: { onStart: () => void }) {
  return (
    <>
      <div className="actions">
        <button className="button button--primary" type="button" onClick={onStart}>
          {tour.ui.startTour}
        </button>
        <CTA />
      </div>
      <TrackingForm />
    </>
  );
}
