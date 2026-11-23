import { randomInteger } from './randomUtils';
import { mixHexColors } from './colorUtils';
import { clamp } from './numberUtils';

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

export function areGradientStopsEqual(
  left: readonly PositionedColorStop[],
  right: readonly PositionedColorStop[],
) {
  return left === right || (
    left.length === right.length
    && left.every((stop, index) => (
      stop.color === right[index].color
      && stop.position === right[index].position
    ))
  );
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

// Rounds positions to whole percents that rise by at least one, so no two
// stops share a position (which the shader draws as a hard step).
export function createAscendingGradientStops<
  TStop extends PositionedColorStop,
>(stops: readonly TStop[]): TStop[] {
  let previousPosition = -1;

  return stops.map((stop) => {
    const position = Math.min(
      100,
      Math.max(Math.round(stop.position), previousPosition + 1),
    );

    previousPosition = position;
    return { ...stop, position };
  });
}

// A hard-edged version of a gradient: each run of one color holds flat, and
// the color switches at once halfway to the next run. The switch is two stops
// at one position, which the shader draws as a step, so the result has two
// stops per run.
export function createCrispGradientStops(
  stops: readonly PositionedColorStop[],
): PositionedColorStop[] {
  const runs: Array<{ color: string; start: number; end: number }> = [];

  for (const stop of sortGradientStopsByPosition(stops)) {
    const run = runs.at(-1);

    if (run && run.color.toLowerCase() === stop.color.toLowerCase()) {
      run.end = stop.position;
    } else {
      runs.push({ color: stop.color, start: stop.position, end: stop.position });
    }
  }

  if (runs.length < 2) {
    return stops.map(({ color, position }) => ({ color, position }));
  }

  const switches: number[] = [];

  runs.slice(1).forEach((run, index) => {
    switches.push(clamp(
      Math.round((runs[index].end + run.start) / 2),
      (switches.at(-1) ?? 0) + 1,
      99 - (runs.length - 2 - index),
    ));
  });

  return runs.flatMap((run, index) => [
    { color: run.color, position: index === 0 ? 0 : switches[index - 1] },
    {
      color: run.color,
      position: index === runs.length - 1 ? 100 : switches[index],
    },
  ]);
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
