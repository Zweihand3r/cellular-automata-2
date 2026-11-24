import {
  CANONICAL_STARTUP_VISUAL_PRESET,
  VISUAL_PRESETS,
  type VisualPreset,
} from '../constants/visualFamilyPresets';
import type { AgeGradientStop } from '../constants/visualPresets';
import type { GridMetrics } from '../simulation/engine/engineTypes';
import { choose } from '../utilities/randomUtils';
import { getPhaseLengthScale, scalePhaseLength } from './phaseLengthScale';

// A session opens with one of the presets marked `startup`. Only its
// appearance applies: instrument defaults keep composition and Trails onset.
const STARTUP_VISUAL_PRESETS = (VISUAL_PRESETS as readonly VisualPreset[])
  .filter((preset) => preset.startup === true);
const startupSessionVisualProfile = STARTUP_VISUAL_PRESETS.length > 0
  ? choose(STARTUP_VISUAL_PRESETS)
  : CANONICAL_STARTUP_VISUAL_PRESET;

type StartupSessionVisualProfile = Omit<
  VisualPreset,
  'ageGradientStops' | 'refractoryGradientStops' | 'trailGradientStops'
> & {
  ageGradientStops: AgeGradientStop[];
  refractoryGradientStops: AgeGradientStop[];
  trailGradientStops: AgeGradientStop[];
};

export function getStartupSessionVisualProfile(): StartupSessionVisualProfile {
  return {
    ...startupSessionVisualProfile,
    ageGradientStops: startupSessionVisualProfile.ageGradientStops.map(
      (stop) => ({ ...stop }),
    ),
    refractoryGradientStops:
      startupSessionVisualProfile.refractoryGradientStops.map(
        (stop) => ({ ...stop }),
      ),
    trailGradientStops: startupSessionVisualProfile.trailGradientStops.map(
      (stop) => ({ ...stop }),
    ),
  };
}

export function getStartupSessionVisualStrategy() {
  return startupSessionVisualProfile.strategy;
}

// The startup look's lengths are written for the reference grid, but the 2D
// grid is sized from the viewport only after launch. Once it is, the lengths
// scale to it like a preset's, unless they no longer match the startup look
// (a restored session or an edit came first). Returns null when nothing
// changes.
export function createStartupPhaseLengthPatch({
  ageLength,
  gridMetrics,
  trailLength,
}: {
  ageLength: number;
  gridMetrics: Pick<GridMetrics, 'columns' | 'rows'>;
  trailLength: number;
}) {
  const scale = getPhaseLengthScale(gridMetrics);

  if (
    scale === 1
    || ageLength !== startupSessionVisualProfile.ageLength
    || trailLength !== startupSessionVisualProfile.trailLength
  ) {
    return null;
  }

  return {
    ageLength: scalePhaseLength(ageLength, scale),
    trailLength: scalePhaseLength(trailLength, scale),
  };
}
