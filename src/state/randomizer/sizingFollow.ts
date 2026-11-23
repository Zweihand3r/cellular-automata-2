import {
  setCellSizingProfileMode,
  type CellSizingLayerId,
  type CellSizingMode,
  type CellSizingSettings,
} from '../../constants/cellSizing';
import {
  setCellHeightProfile,
  type SurfaceHeightSettings,
} from '../../constants/surface';
import type { PositionedColorStop } from '../../utilities/gradientUtils';
import {
  getGradientBackgroundShape,
  type GradientBackgroundShape,
} from '../../visual/gradientBackgroundShape';

// The gradient fields a visual roll can change, shared by 2D and Volume.
export type SizingFollowGradients = {
  ageGradientStops: readonly PositionedColorStop[];
  ageLoop: boolean;
  backgroundColor: string;
  refractoryGradientStops: readonly PositionedColorStop[];
  trailGradientStops: readonly PositionedColorStop[];
  trailLoop: boolean;
};

export type SizingFollowModes = Partial<Record<CellSizingLayerId, CellSizingMode>>;

const MODE_FOR_SHAPE = {
  emerging: 'grow',
  fading: 'shrink',
  swelling: 'pulse',
  steady: 'fixed',
} as const satisfies Record<GradientBackgroundShape, CellSizingMode>;

// Cell sizing and 2.5D heights read each cell's gradient phase, so a roll
// that changes a layer's gradient or loop (or the background it is measured
// against) sets that layer's mode to match: a looping layer pulses, with no
// snap where the phase wraps, and a holding one follows its gradient's shape
// against the background (emerging grows, fading shrinks, swelling pulses,
// steady stays fixed). Refractory has no Pulse and never loops, so a
// swelling refractory gradient stays fixed. Ranges are never rolled.
export function followGradientSizingModes(
  before: SizingFollowGradients,
  after: SizingFollowGradients,
): SizingFollowModes {
  const backgroundChanged = before.backgroundColor !== after.backgroundColor;
  const modes: SizingFollowModes = {};

  if (
    backgroundChanged
    || before.ageLoop !== after.ageLoop
    || !sameStops(before.ageGradientStops, after.ageGradientStops)
  ) {
    modes.living = followMode(
      after.ageGradientStops,
      after.backgroundColor,
      after.ageLoop,
    );
  }

  if (
    backgroundChanged
    || before.trailLoop !== after.trailLoop
    || !sameStops(before.trailGradientStops, after.trailGradientStops)
  ) {
    modes.trails = followMode(
      after.trailGradientStops,
      after.backgroundColor,
      after.trailLoop,
    );
  }

  if (
    backgroundChanged
    || !sameStops(before.refractoryGradientStops, after.refractoryGradientStops)
  ) {
    const mode = followMode(
      after.refractoryGradientStops,
      after.backgroundColor,
      false,
    );
    modes.refractory = mode === 'pulse' ? 'fixed' : mode;
  }

  return modes;
}

export function applyModesToCellSizing(
  settings: CellSizingSettings,
  modes: SizingFollowModes,
): CellSizingSettings {
  return (Object.keys(modes) as CellSizingLayerId[]).reduce(
    (next, layer) => setCellSizingProfileMode(next, layer, modes[layer]!),
    settings,
  );
}

export function applyModesToSurfaceHeights(
  settings: SurfaceHeightSettings,
  modes: SizingFollowModes,
): SurfaceHeightSettings {
  return (Object.keys(modes) as CellSizingLayerId[]).reduce(
    (next, layer) => setCellHeightProfile(next, layer, {
      ...next[layer],
      mode: modes[layer]!,
    }),
    settings,
  );
}

function followMode(
  stops: readonly PositionedColorStop[],
  backgroundColor: string,
  loop: boolean,
): CellSizingMode {
  return loop
    ? 'pulse'
    : MODE_FOR_SHAPE[getGradientBackgroundShape(stops, backgroundColor)];
}

function sameStops(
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
