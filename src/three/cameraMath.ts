import { CatmullRomCurve3, Vector3 } from 'three';
import type { Range } from '../data/types';

export interface CameraStop {
  range: Range;
  position: Vector3;
  look: Vector3;
}

/** Metres the camera keeps drifting on each side of a station while it lingers there. */
const DRIFT = 0.8;
/** Half length of that slow stretch, as a share of the station range. */
const HOLD = 0.15;

/** Monotone cubic interpolation: continuous speed, never runs backwards. */
export function monotoneCurve(xs: number[], ys: number[]): (x: number) => number {
  const slopes = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i]));
  const tangents = xs.map((_, i) => {
    const before = slopes[i - 1];
    const after = slopes[i];
    if (before === undefined || after === undefined || before * after <= 0) return 0;
    return 2 / (1 / before + 1 / after);
  });

  return (x) => {
    if (x <= xs[0]) return ys[0];
    const last = xs.length - 1;
    if (x >= xs[last]) return ys[last];
    let i = 0;
    while (x > xs[i + 1]) i += 1;
    const width = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / width;
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      ys[i] * (2 * t3 - 3 * t2 + 1) +
      tangents[i] * width * (t3 - 2 * t2 + t) +
      ys[i + 1] * (-2 * t3 + 3 * t2) +
      tangents[i + 1] * width * (t3 - t2)
    );
  };
}

export function createCameraPath(stops: CameraStop[]) {
  if (stops.length < 2) throw new Error('Camera path needs at least two stations');
  const segments = stops.length - 1;
  const positions = new CatmullRomCurve3(
    stops.map((s) => s.position),
    false,
    'centripetal',
  );
  const looks = new CatmullRomCurve3(
    stops.map((s) => s.look),
    false,
    'centripetal',
  );
  // Travel starts before a range ends: moving only in the short gaps would feel like a jump.
  const xs = stops.flatMap(({ range: [from, to] }, i) => {
    const middle = (from + to) / 2;
    const hold = (to - from) * HOLD;
    return [i === 0 ? from : middle - hold, i === segments ? to : middle + hold];
  });
  // Converted to a share of each segment so a long segment does not mean a long drift.
  const drift = (from: number, to: number) => {
    const metres = stops[from].position.distanceTo(stops[to].position);
    return Math.min(0.1, DRIFT / metres) / segments;
  };
  const ys = stops.flatMap((_, i) => [
    i === 0 ? 0 : i / segments - drift(i, i - 1),
    i === segments ? 1 : i / segments + drift(i, i + 1),
  ]);
  const toCurve = monotoneCurve(xs, ys);

  return {
    /** Writes into the given vectors so the render loop does not allocate. */
    sample(progress: number, position: Vector3, look: Vector3) {
      const u = toCurve(progress);
      positions.getPoint(u, position);
      looks.getPoint(u, look);
    },
  };
}
