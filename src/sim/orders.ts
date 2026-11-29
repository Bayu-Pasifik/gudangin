import type { Order } from './DataSource';

const ORDER_COUNT = 4;

/** Rolling order list: one order moves a step at a time, finished ones are replaced. */
export function createOrderBook(statuses: string[], rng: () => number) {
  const newCode = () => `GDG-${String(Math.floor(rng() * 1_000_000)).padStart(6, '0')}`;
  let steps = Array.from({ length: ORDER_COUNT }, () => ({
    code: newCode(),
    step: Math.floor(rng() * (statuses.length - 1)),
  }));
  const toOrders = (): Order[] => steps.map((o) => ({ code: o.code, status: statuses[o.step] }));

  return {
    list: toOrders,
    advance(): Order[] {
      const index = Math.floor(rng() * steps.length);
      const current = steps[index];
      if (current.step >= statuses.length - 1) {
        steps = [{ code: newCode(), step: 0 }, ...steps.filter((_, i) => i !== index)];
      } else {
        steps = steps.map((o, i) => (i === index ? { ...o, step: o.step + 1 } : o));
      }
      return toOrders();
    },
  };
}
