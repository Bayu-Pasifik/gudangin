import { whatsappUrl } from '../data/format';
import { tour } from '../data/tour';
import './buttons.css';

interface Props {
  label?: string;
  message?: string;
}

export function CTA({ label = tour.ui.whatsappCta, message = tour.site.whatsappMessage }: Props) {
  return (
    <a
      className="button button--whatsapp"
      href={whatsappUrl(tour.site.whatsapp, message)}
      target="_blank"
      rel="noopener noreferrer"
    >
      {label}
    </a>
  );
}
