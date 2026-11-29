// Validates the shape of tour.json that TypeScript cannot check on a JSON import.
import { readFileSync } from 'node:fs';

const tour = JSON.parse(readFileSync(process.argv[2] ?? 'src/data/tour.json', 'utf8'));
const errors = [];
const ids = tour.stations.map((station) => station.id);
if (ids.length < 9 || ids.length > 10) errors.push(`station count ${ids.length}`);
if (new Set(ids).size !== ids.length) errors.push('duplicate station id');

const defined = new Set();
let previousEnd = -1;
for (const station of tour.stations) {
  const [from, to] = station.range ?? [];
  if (!(from >= 0 && to <= 1 && from < to)) errors.push(`bad range: ${station.id}`);
  if (from <= previousEnd) errors.push(`range overlap or no gap: ${station.id}`);
  previousEnd = to;
  if (!station.camera?.target || !station.camera?.look) errors.push(`camera: ${station.id}`);
  if (station.title.split(/\s+/).length > 4) errors.push(`title over 4 words: ${station.id}`);
  const count = station.metrics.length;
  if (station.id !== 'hero' && (count < 2 || count > 3)) errors.push(`metrics: ${station.id}`);
  for (const metric of station.metrics) {
    if (metric.ref) {
      if (!defined.has(metric.key)) errors.push(`bad ref: ${metric.key}`);
      continue;
    }
    if (defined.has(metric.key)) errors.push(`duplicate metric: ${metric.key}`);
    defined.add(metric.key);
    const { type, min, max, step, perHour } = metric.sim ?? {};
    if (type === 'counter' && !(perHour > 0)) errors.push(`counter rate: ${metric.key}`);
    else if (type === 'gauge') {
      if (!(step > 0 && metric.base >= min && metric.base <= max)) {
        errors.push(`gauge bounds: ${metric.key}`);
      }
    } else if (type !== 'counter') errors.push(`sim type: ${metric.key}`);
  }
}
try {
  new RegExp(tour.tracking.pattern);
} catch {
  errors.push('tracking pattern');
}

console.log({ stations: ids.length, metrics: defined.size });
console.log(errors.length ? errors : 'OK');
process.exit(errors.length ? 1 : 0);
