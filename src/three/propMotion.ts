/** Pure motion rules for the animated props. Positions are three.js Z (corridor is -Z). */

export const smoothstep = (value: number) => {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
};

/** Moves a parcel along a belt and sends it back to the start when it reaches the end. */
export function beltZ(startZ: number, beltStart: number, beltLength: number, travelled: number) {
  const offset = -startZ - beltStart + travelled;
  return -(beltStart + (((offset % beltLength) + beltLength) % beltLength));
}

/** Slow back and forth drive of the forklift around its parking spot. */
export const forkliftZ = (homeZ: number, seconds: number) => homeZ + Math.sin(seconds * 0.25) * 3.5;

/** The inbound truck backs into the dock while the visitor approaches. */
export const arrivingZ = (dockedZ: number, progress: number, arrivedAt: number) =>
  dockedZ + (1 - smoothstep(progress / arrivedAt)) * 6;

/** The outbound truck drives away during the end of the loading station. */
export const departingZ = (dockedZ: number, progress: number, from: number, to: number) =>
  dockedZ - smoothstep((progress - from) / (to - from)) * 14;
