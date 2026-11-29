import type { TourData } from './types';
import raw from './tour.json';

// JSON imports widen tuples and unions; scripts/check-tour.mjs validates the actual shape.
export const tour = raw as unknown as TourData;
