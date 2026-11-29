import { tour } from '../data/tour';
import './LoadingScreen.css';

export function LoadingScreen({ progress }: { progress: number }) {
  const percent = Math.round(progress);
  return (
    <div className="loading" role="status">
      <p className="loading__label">{tour.ui.loading}</p>
      <progress className="loading__bar" max={100} value={percent} aria-label={tour.ui.loading} />
      <p className="loading__value">{percent}%</p>
    </div>
  );
}
