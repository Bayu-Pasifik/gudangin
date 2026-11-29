import { useState, type FormEvent } from 'react';
import { tour } from '../data/tour';
import { dataSource } from '../sim';
import './TrackingForm.css';

export function TrackingForm() {
  const [code, setCode] = useState('');
  const [result, setResult] = useState('');

  function submit(event: FormEvent) {
    event.preventDefault();
    const status = dataSource.track(code);
    setResult(status ? `${tour.ui.trackingStatus}: ${status}` : tour.ui.trackingInvalid);
  }

  return (
    <form className="tracking" onSubmit={submit}>
      <label className="tracking__label" htmlFor="tracking-code">
        {tour.ui.trackingLabel}
      </label>
      <div className="tracking__row">
        <input
          id="tracking-code"
          className="tracking__input"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder={tour.ui.trackingPlaceholder}
          autoComplete="off"
        />
        <button className="button button--ghost" type="submit">
          {tour.ui.trackingButton}
        </button>
      </div>
      <p className="tracking__result" aria-live="polite">
        {result}
      </p>
    </form>
  );
}
