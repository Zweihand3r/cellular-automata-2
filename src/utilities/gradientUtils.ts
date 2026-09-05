import { randomInteger } from './randomUtils';
import { mixHexColors } from './colorUtils';

export type PositionedColorStop = {
  color: string;
  position: number;
};

export type GradientStopsUpdater<
  TStop extends PositionedColorStop = PositionedColorStop,
> = (stops: readonly TStop[]) => readonly TStop[];

export function sortGradientStopsByPosition<
  TStop extends PositionedColorStop,
>(stops: readonly TStop[]) {
  return stops.slice().sort((left, right) => left.position - right.position);
}

export function createJitteredPositions(count: number, jitter: number) {
  if (count <= 0) {
    return [];
  }

  if (count === 1) {
    return [0];
  }

  const spacing = 100 / (count - 1);
  const maximumOrderedJitter = Math.max(
    0,
    Math.floor((spacing - 1) / 2),
  );
  const safeJitter = Math.min(
    Math.abs(Math.trunc(jitter)),
    maximumOrderedJitter,
  );

  return Array.from({ length: count }, (_, index) => {
    if (index === 0) {
      return 0;
    }

    if (index === count - 1) {
      return 100;
    }

    const basePosition = spacing * index;
    return Math.round(
      basePosition + randomInteger(-safeJitter, safeJitter),
    );
  });
}

export function normalizeGradientStops<TStop extends PositionedColorStop>(
  stops: TStop[],
  maxStops: number,
) {
  const sortedStops = stops
    .slice(0, maxStops)
    .sort((left, right) => left.position - right.position);

  return sortedStops.map((stop, index) => {
    if (index === 0) {
      return { ...stop, position: 0 };
    }

    if (index === sortedStops.length - 1) {
      return { ...stop, position: 100 };
    }

    const minPosition = index;
    const maxPosition = 100 - (sortedStops.length - 1 - index);

    return {
      ...stop,
      position: Math.min(maxPosition, Math.max(minPosition, Math.round(stop.position))),
    };
  });
}

export function stopsFromColors(colors: string[], positions: number[]) {
  return colors.map((color, index) => ({
    color,
    position: positions[index] ?? 100,
  }));
}

export function sampleGradientColor(
  stops: readonly PositionedColorStop[],
  position: number,
) {
  const sortedStops = sortGradientStopsByPosition(stops);
  const firstStop = sortedStops[0];
  const lastStop = sortedStops.at(-1);

  if (!firstStop || !lastStop) {
    return '#ffffff';
  }

  if (position <= firstStop.position) {
    return firstStop.color;
  }

  if (position >= lastStop.position) {
    return lastStop.color;
  }

  const rightIndex = sortedStops.findIndex((stop) => stop.position >= position);
  const rightStop = sortedStops[rightIndex];
  const leftStop = sortedStops[Math.max(0, rightIndex - 1)];
  const span = Math.max(1, rightStop.position - leftStop.position);

  return mixHexColors(
    leftStop.color,
    rightStop.color,
    (position - leftStop.position) / span,
  );
}
