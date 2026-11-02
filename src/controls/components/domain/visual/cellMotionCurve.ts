import type {
  CellSizingLayerId,
  CellSizingMode,
} from '../../../../constants/cellSizing';
import { roundToStep } from '../../../../utilities/numberUtils';

export type CellMotionProfileValue = {
  mode: CellSizingMode;
  minimum: number;
  maximum: number;
};

export type CellMotionRange = {
  min: number;
  max: number;
  step: number;
  suffix: string;
  /** Lower-case noun used in accessible names, such as "cell fill". */
  label: string;
  /** Fill also shows sample cells under the chart. */
  kind: 'fill' | 'height';
};

export type CellMotionPhase =
  // Age and Trails continue after their length (loop or hold).
  | {
      kind: 'continuous';
      startLabel: string;
      endLabel: string;
      loop: boolean;
    }
  // Refractory counts down once and then the cell is empty.
  | {
      kind: 'countdown';
      startLabel: string;
      endLabel: string;
      stateCount: number;
    };

export type CellMotionHandles =
  | { shape: 'ramp'; start: number; end: number }
  | { shape: 'pulse'; base: number; peak: number };

/**
 * Ramp handles are the values at the start and end of the phase. Fixed
 * profiles render at their maximum, matching the shader, which ignores the
 * stored minimum.
 */
export function profileToHandles({
  mode,
  minimum,
  maximum,
}: CellMotionProfileValue): CellMotionHandles {
  switch (mode) {
    case 'pulse':
      return { shape: 'pulse', base: minimum, peak: maximum };
    case 'grow':
      return { shape: 'ramp', start: minimum, end: maximum };
    case 'shrink':
      return { shape: 'ramp', start: maximum, end: minimum };
    default:
      return { shape: 'ramp', start: maximum, end: maximum };
  }
}

/**
 * Start below end is Grow, above is Shrink, and equal is Fixed. Pulse keeps
 * the base at or below the peak.
 */
export function handlesToProfile(
  handles: CellMotionHandles,
): CellMotionProfileValue {
  if (handles.shape === 'pulse') {
    return {
      mode: 'pulse',
      minimum: Math.min(handles.base, handles.peak),
      maximum: handles.peak,
    };
  }

  const { start, end } = handles;

  if (start === end) {
    return { mode: 'fixed', minimum: start, maximum: start };
  }

  return start < end
    ? { mode: 'grow', minimum: start, maximum: end }
    : { mode: 'shrink', minimum: end, maximum: start };
}

/**
 * Mode buttons keep the current min and max where they still make sense.
 * Fixed keeps the stored minimum (the shader ignores it), so switching back
 * restores the previous ramp. Grow, Shrink, and Pulse need a visible range;
 * when min equals max, the lower value drops to half (or the top rises to the
 * range maximum when already at the floor).
 */
export function switchCellMotionMode(
  profile: CellMotionProfileValue,
  mode: CellSizingMode,
  range: Pick<CellMotionRange, 'min' | 'max' | 'step'>,
): CellMotionProfileValue {
  if (profile.mode === mode) {
    return profile;
  }

  if (mode === 'fixed') {
    return { ...profile, mode };
  }

  const { minimum, maximum } = profile;

  if (minimum < maximum) {
    return { mode, minimum, maximum };
  }

  if (maximum > range.min) {
    return {
      mode,
      minimum: Math.max(range.min, roundToStep(maximum / 2, range.step)),
      maximum,
    };
  }

  return { mode, minimum: maximum, maximum: range.max };
}

/** SVG polyline through `samples + 1` evenly spaced phases from `from` to `to`. */
export function buildCellMotionPath(
  from: number,
  to: number,
  toX: (phase: number) => number,
  toY: (phase: number) => number,
  samples: number,
) {
  let path = '';

  for (let index = 0; index <= samples; index += 1) {
    const phase = from + ((to - from) * index) / samples;
    path += `${index === 0 ? 'M' : 'L'}${toX(phase).toFixed(2)} ${toY(phase).toFixed(2)}`;
  }

  return path;
}

export type CellMotionPhaseOptions = {
  ageLength: number;
  ageLoop: boolean;
  refractoryStateCount: number;
  trailLength: number;
  trailLoop: boolean;
};

export function getCellMotionPhase(
  layer: CellSizingLayerId,
  options: CellMotionPhaseOptions,
): CellMotionPhase {
  if (layer === 'refractory') {
    const stateCount = Math.max(0, options.refractoryStateCount);

    return {
      kind: 'countdown',
      startLabel: 'Death',
      endLabel: stateCount === 0 ? 'No states' : formatSteps(stateCount),
      stateCount,
    };
  }

  // Trails may start at death or after the refractory countdown.
  return layer === 'living'
    ? {
        kind: 'continuous',
        startLabel: 'Birth',
        endLabel: formatSteps(options.ageLength),
        loop: options.ageLoop,
      }
    : {
        kind: 'continuous',
        startLabel: 'Trail start',
        endLabel: formatSteps(options.trailLength),
        loop: options.trailLoop,
      };
}

function formatSteps(count: number) {
  return `${count} ${count === 1 ? 'step' : 'steps'}`;
}
