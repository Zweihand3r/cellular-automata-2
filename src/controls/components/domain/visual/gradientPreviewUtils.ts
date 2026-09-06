import { sortGradientStopsByPosition } from '../../../../utilities/gradientUtils';

export function createGradientPreviewBackground(
  stops: ReadonlyArray<{ color: string; position: number }>,
) {
  const gradientStops = sortGradientStopsByPosition(stops)
    .map((stop) => `${stop.color} ${stop.position}%`)
    .join(', ');

  return `linear-gradient(90deg, ${gradientStops})`;
}
