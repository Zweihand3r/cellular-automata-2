import type { RandomizerInstrumentId } from '../../constants/randomizerConfig';
import type {
  AgeGradientStop,
  VisualFamilyStrategyId,
} from '../../constants/visualPresets';
import type { TrailOnset } from '../../constants/visualLayers';
import { pickWeightedKey, type Weights } from '../../utilities/randomUtils';
import { createRandomVisualFamily } from '../../visual/visualFamilyRandomizer';
import { createRecipePaletteFor } from '../../visual/visualRecipeGenerator';
import type {
  KeptPalette,
  VisualPalette,
} from '../../visual/visualRecipePalette';

export type VisualFamilyRandomizerState = {
  ageGradientStops: AgeGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  backgroundColor: string;
  monoColor: string;
  refractoryGradientStops: AgeGradientStop[];
  trailGradientStops: AgeGradientStop[];
  trailLength: number;
  trailLoop: boolean;
  trailOnset: TrailOnset;
};

export type VisualFamilyRandomizerLocks = {
  ageLength: boolean;
  ageLoop: boolean;
  backgroundColor: boolean;
  trailLength: boolean;
  trailLoop: boolean;
};

type RandomVisualFamilyPatchOptions = {
  instrumentId: RandomizerInstrumentId;
  backgroundBehavior?: 'lock-aware' | 'preserve';
  backgroundColor?: string;
  palette?: VisualPalette;
  stateCount: number;
  strategy?: VisualFamilyStrategyId;
  trailOnset?: TrailOnset;
  // Grid scale for the rolled age and trail lengths; Volume passes 1.
  lengthScale: number;
};

// A visual family roll planned before it runs, so the store can remember the
// style and the palette it used.
export type VisualFamilyGenerationPlan = {
  backgroundColor: string;
  strategy: VisualFamilyStrategyId;
  palette: VisualPalette;
};

// Locked layers' palettes carry over, used by the style as they are.
export function createVisualFamilyGenerationPlan(
  strategy: VisualFamilyStrategyId,
  backgroundColor: string,
  keptPalette?: KeptPalette,
): VisualFamilyGenerationPlan {
  return {
    backgroundColor,
    strategy,
    palette: createRecipePaletteFor(strategy, backgroundColor, keptPalette),
  };
}

// The palettes of the layers whose Palette lock is on.
export function getKeptPalette(
  locks: { agePalette: boolean; trailPalette: boolean },
  palette: VisualPalette,
): KeptPalette {
  return {
    ...(locks.agePalette ? { age: palette.age } : {}),
    ...(locks.trailPalette ? { trails: palette.trails } : {}),
  };
}

export function createRandomVisualFamilyPatch(
  state: VisualFamilyRandomizerState,
  locks: VisualFamilyRandomizerLocks,
  {
    instrumentId,
    backgroundBehavior = 'lock-aware',
    backgroundColor,
    palette,
    stateCount,
    strategy,
    trailOnset = state.trailOnset,
    lengthScale,
  }: RandomVisualFamilyPatchOptions,
): Partial<VisualFamilyRandomizerState> {
  const preserveBackground = backgroundBehavior === 'preserve'
    || locks.backgroundColor;
  const visual = createRandomVisualFamily({
    instrumentId,
    strategy,
    backgroundColor: preserveBackground
      ? state.backgroundColor
      : backgroundColor,
    palette,
    stateCount,
    trailOnset,
    lengthScale,
  });

  return {
    ...(preserveBackground
      ? {}
      : { backgroundColor: visual.backgroundColor }),
    monoColor: visual.monoColor,
    ageGradientStops: visual.ageGradientStops,
    ...(locks.ageLength ? {} : { ageLength: visual.ageLength }),
    ...(locks.ageLoop ? {} : { ageLoop: visual.ageLoop }),
    refractoryGradientStops: visual.refractoryGradientStops,
    trailGradientStops: visual.trailGradientStops,
    ...(locks.trailLength ? {} : { trailLength: visual.trailLength }),
    ...(locks.trailLoop ? {} : { trailLoop: visual.trailLoop }),
  };
}

// 'any' draws from the given weights: the Focus's for global and section
// rolls, Random's for Visual style shuffles.
export function resolveVisualFamilyStrategy(
  selection: 'any' | VisualFamilyStrategyId,
  weights: Weights<VisualFamilyStrategyId>,
): VisualFamilyStrategyId {
  return selection === 'any'
    ? pickWeightedKey(weights)
    : selection;
}
