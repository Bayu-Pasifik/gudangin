import { tour } from '../data/tour';
import { useLiveData } from '../hooks/useLiveData';
import './Feed.css';

function EventFeed() {
  const events = useLiveData((snapshot) => snapshot.events);
  return (
    <ul className="feed__list">
      {events.map((event) => (
        <li key={event.id} className={`feed__item feed__item--${event.type}`}>
          {event.text}
        </li>
      ))}
    </ul>
  );
}

function OrderFeed() {
  const orders = useLiveData((snapshot) => snapshot.orders);
  return (
    <ul className="feed__list">
      {orders.map((order) => (
        <li key={order.code} className="feed__item feed__item--order">
          <span className="feed__code">{order.code}</span>
          <span>{order.status}</span>
        </li>
      ))}
    </ul>
  );
}

export function Feed({ kind }: { kind: 'events' | 'orders' }) {
  return (
    <div className="feed" data-moment="metric">
      <p className="feed__title">{kind === 'events' ? tour.ui.eventLabel : tour.ui.ordersTitle}</p>
      {kind === 'events' ? <EventFeed /> : <OrderFeed />}
    </div>
  );
}
