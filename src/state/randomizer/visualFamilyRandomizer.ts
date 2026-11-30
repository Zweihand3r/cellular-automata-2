import type { RandomizerInstrumentId } from '../../constants/randomizerConfig';
import {
  VISUAL_PRESETS,
  type VisualPreset,
  type VisualPresetId,
} from '../../constants/visualFamilyPresets';
import type {
  AgeGradientStop,
  VisualFamilyStrategyId,
} from '../../constants/visualPresets';
import type { TrailOnset } from '../../constants/visualLayers';
import {
  choose,
  pickWeighted,
  pickWeightedKey,
  rollChance,
  type Weights,
} from '../../utilities/randomUtils';
import { scalePhaseLength } from '../../visual/phaseLengthScale';
import {
  applyPinnedLook,
  createRandomVisualFamily,
  type PinnedLook,
} from '../../visual/visualFamilyRandomizer';
import { createRecipePaletteFor } from '../../visual/visualRecipeGenerator';
import {
  deriveLayerPalette,
  type KeptPalette,
  type VisualPalette,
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
  // A preset the plan rolled; its look applies instead of a generated one.
  preset?: VisualPreset;
  // Grid scale for a preset's lengths: always the grid's full scale.
  presetLengthScale?: number;
  stateCount: number;
  strategy?: VisualFamilyStrategyId;
  trailOnset?: TrailOnset;
  // Grid scale for the rolled age and trail lengths; Volume passes 1.
  lengthScale: number;
  // Parts of the look a Specimens specimen pins: on generated looks, and on
  // a preset only when the specimen's presets follow its look (the caller
  // passes none for other presets).
  pinned?: PinnedLook;
};

// A visual family roll planned before it runs, so the store can remember the
// style, the palette, and any preset it used.
export type VisualFamilyGenerationPlan = {
  backgroundColor: string;
  strategy: VisualFamilyStrategyId;
  palette: VisualPalette;
  preset?: VisualPreset;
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

// A global or Visual section roll's plan: now and then a visual preset that
// suits the focus, otherwise a fresh look in a recipe drawn from the focus's
// weights. Presets bring their own colors, so they never roll while the
// Background lock or a Palette lock keeps colors.
export function createGlobalVisualFamilyPlan({
  backgroundColor,
  backgroundLocked,
  keptPalette,
  presetBoosts,
  presetChance,
  presetIds,
  recipeWeights,
}: {
  backgroundColor: string;
  backgroundLocked: boolean;
  keptPalette: KeptPalette;
  presetBoosts: Partial<Record<VisualPresetId, number>>;
  presetChance: number;
  // A specimen's own presets, rolled evenly instead (variants included).
  presetIds?: readonly VisualPresetId[];
  recipeWeights: Weights<VisualFamilyStrategyId>;
}): VisualFamilyGenerationPlan {
  const keepsColors = backgroundLocked
    || keptPalette.age !== undefined
    || keptPalette.trails !== undefined;
  const preset = keepsColors || !rollChance(presetChance)
    ? undefined
    : presetIds && presetIds.length > 0
      ? getVisualPresetById(choose(presetIds))
      : pickVisualPreset(recipeWeights, presetBoosts);

  if (preset) {
    return {
      backgroundColor: preset.backgroundColor,
      strategy: preset.strategy,
      palette: {
        age: deriveLayerPalette(preset.ageGradientStops, preset.backgroundColor),
        trails: deriveLayerPalette(
          preset.trailGradientStops,
          preset.backgroundColor,
        ),
      },
      preset,
    };
  }

  return createVisualFamilyGenerationPlan(
    resolveVisualFamilyStrategy('any', recipeWeights),
    backgroundColor,
    keptPalette,
  );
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
    preset,
    presetLengthScale = 1,
    stateCount,
    strategy,
    trailOnset = state.trailOnset,
    lengthScale,
    pinned,
  }: RandomVisualFamilyPatchOptions,
): Partial<VisualFamilyRandomizerState> {
  const preserveBackground = backgroundBehavior === 'preserve'
    || locks.backgroundColor;

  if (preset) {
    const presetPatch = createPresetVisualFamilyPatch(
      preset,
      locks,
      preserveBackground,
      presetLengthScale,
    );

    return pinned && palette
      ? pinPresetPatch(presetPatch, {
          backgroundColor: preserveBackground
            ? state.backgroundColor
            : preset.backgroundColor,
          instrumentId,
          locks,
          palette,
          pinned,
          state,
        })
      : presetPatch;
  }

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
    pinned,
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
// rolls, the even shuffle weights for Recipe shuffles.
export function resolveVisualFamilyStrategy(
  selection: 'any' | VisualFamilyStrategyId,
  weights: Weights<VisualFamilyStrategyId>,
): VisualFamilyStrategyId {
  return selection === 'any'
    ? pickWeightedKey(weights)
    : selection;
}

// Each recipe's share of the focus's weight is split among its presets, so a
// recipe with many presets rolls no more often; boosts favour the presets
// that suit the focus.
// A recipe's weight is split evenly among its presets' slots; a preset and
// its variants share one slot evenly.
function pickVisualPreset(
  recipeWeights: Weights<VisualFamilyStrategyId>,
  boosts: Partial<Record<VisualPresetId, number>>,
) {
  // Listed-only presets roll only where they are listed by id.
  const presets = (VISUAL_PRESETS as readonly VisualPreset[])
    .filter((preset) => !preset.listedOnly);
  const slotCounts = new Map<VisualFamilyStrategyId, number>();
  const slotSizes = new Map<string, number>();
  const getSlotId = (preset: VisualPreset) => preset.variantOf ?? preset.id;

  for (const preset of presets) {
    if (preset.variantOf === undefined) {
      slotCounts.set(preset.strategy, (slotCounts.get(preset.strategy) ?? 0) + 1);
    }

    slotSizes.set(getSlotId(preset), (slotSizes.get(getSlotId(preset)) ?? 0) + 1);
  }

  const candidates = presets
    .map((preset) => ({
      value: preset,
      weight: (recipeWeights[preset.strategy] ?? 0)
        / (slotCounts.get(preset.strategy) ?? 1)
        / (slotSizes.get(getSlotId(preset)) ?? 1)
        * (boosts[preset.id as VisualPresetId] ?? 1),
    }))
    .filter(({ weight }) => weight > 0);

  return candidates.length > 0 ? pickWeighted(candidates) : undefined;
}

function getVisualPresetById(id: VisualPresetId): VisualPreset {
  const preset = (VISUAL_PRESETS as readonly VisualPreset[]).find(
    (candidate) => candidate.id === id,
  );

  if (!preset) {
    throw new Error(`Unknown visual preset: ${id}.`);
  }

  return preset;
}

// A preset that follows a specimen's look keeps its colours and takes the
// pinned Age loop and Trails, from its own Trails swatches; locks still hold.
function pinPresetPatch(
  presetPatch: Partial<VisualFamilyRandomizerState>,
  {
    backgroundColor,
    instrumentId,
    locks,
    palette,
    pinned,
    state,
  }: {
    backgroundColor: string;
    instrumentId: RandomizerInstrumentId;
    locks: VisualFamilyRandomizerLocks;
    palette: VisualPalette;
    pinned: PinnedLook;
    state: VisualFamilyRandomizerState;
  },
): Partial<VisualFamilyRandomizerState> {
  const look = applyPinnedLook(
    {
      ageLoop: presetPatch.ageLoop ?? state.ageLoop,
      palette,
      trailGradientStops: presetPatch.trailGradientStops ?? state.trailGradientStops,
      trailLength: presetPatch.trailLength ?? state.trailLength,
      trailLoop: presetPatch.trailLoop ?? state.trailLoop,
    },
    backgroundColor,
    instrumentId,
    pinned,
  );

  return {
    ...presetPatch,
    trailGradientStops: look.trailGradientStops,
    ...(locks.ageLoop ? {} : { ageLoop: look.ageLoop }),
    ...(locks.trailLength ? {} : { trailLength: look.trailLength }),
    ...(locks.trailLoop ? {} : { trailLoop: look.trailLoop }),
  };
}

// A preset's look, keeping the length and loop locks. Its lengths are written
// for the reference grid and take the grid's full scale.
function createPresetVisualFamilyPatch(
  preset: VisualPreset,
  locks: VisualFamilyRandomizerLocks,
  preserveBackground: boolean,
  lengthScale: number,
): Partial<VisualFamilyRandomizerState> {
  return {
    ...(preserveBackground ? {} : { backgroundColor: preset.backgroundColor }),
    monoColor: preset.monoColor,
    ageGradientStops: preset.ageGradientStops.map((stop) => ({ ...stop })),
    ...(locks.ageLength
      ? {}
      : { ageLength: scalePhaseLength(preset.ageLength, lengthScale) }),
    ...(locks.ageLoop ? {} : { ageLoop: preset.ageLoop }),
    refractoryGradientStops: preset.refractoryGradientStops.map(
      (stop) => ({ ...stop }),
    ),
    trailGradientStops: preset.trailGradientStops.map((stop) => ({ ...stop })),
    ...(locks.trailLength
      ? {}
      : { trailLength: scalePhaseLength(preset.trailLength, lengthScale) }),
    ...(locks.trailLoop ? {} : { trailLoop: preset.trailLoop }),
  };
}
