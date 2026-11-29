/** True when any part of a corridor zone is within `reach` metres of the camera along Z. */
export function zoneVisible(zone: number, zoneLength: number, cameraZ: number, reach: number) {
  const center = -(zone + 0.5) * zoneLength;
  return Math.abs(center - cameraZ) - zoneLength / 2 <= reach;
}
