import { tour } from '../data/tour';
import { CTA } from './CTA';
import './Packages.css';

export function Packages() {
  return (
    <section className="packages" aria-labelledby="packages-title">
      <h2 className="packages__title" id="packages-title">
        {tour.ui.packagesTitle}
      </h2>
      <p className="packages__note">{tour.ui.packagesNote}</p>
      <ul className="packages__grid">
        {tour.packages.map((item) => (
          <li key={item.id} className="package">
            <h3>{item.name}</h3>
            <p className="package__price">{item.price}</p>
            <ul className="package__includes">
              {item.includes.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <CTA
              label={tour.ui.packageCta}
              message={tour.ui.packageMessage.replace('{name}', item.name)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
