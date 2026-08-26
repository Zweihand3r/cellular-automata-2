import { randomInteger } from './randomUtils';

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
  return Array.from({ length: count }, (_, index) => {
    if (index === 0) {
      return 0;
    }

    if (index === count - 1) {
      return 100;
    }

    const basePosition = (100 / (count - 1)) * index;
    return Math.round(basePosition + randomInteger(-jitter, jitter));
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
