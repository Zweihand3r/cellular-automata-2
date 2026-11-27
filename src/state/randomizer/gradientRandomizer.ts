import type { RandomizerInstrumentId } from '../../constants/randomizerConfig';
import { createRandomAgeGradientStopColors } from '../../visual/ageGradientRandomizer';
import {
  createRandomLayerGradient,
  type LayerGradientRoll,
} from '../../visual/layerGradientRandomizer';
import { createRandomTrailGradientStopColors } from '../../visual/trailGradientRandomizer';
import {
  createRandomRefractoryLayerGradient,
  createRandomRefractoryLayerGradientStopColors,
} from '../../visual/refractoryLayerRandomizer';
import {
  usesVisualGenerationContext,
  type AgeLayerRandomizerStyleSelection,
  type RefractoryLayerRandomizerStyleSelection,
  type TrailLayerRandomizerStyleSelection,
} from '../../visual/visualLayerRandomizerContract';
import {
  createVisualFamilyRefractoryGradient,
} from '../../visual/visualFamilyRefractoryGenerator';
import {
  createRecipeLayerGradient,
  getRecipeRefractoryBridge,
} from '../../visual/visualRecipeGenerator';
import {
  createLayerPalette,
  getPaletteColors,
  getUsedSwatchColors,
  type LayerPalette,
} from '../../visual/visualRecipePalette';
import { scalePhaseLength } from '../../visual/phaseLengthScale';
import type { AgeGradientStop } from '../../constants/visualPresets';
import type { TrailOnset } from '../../constants/visualLayers';
import type { VisualGenerationContext } from '../../visual/visualGenerationContext';

export type VisualGradientRandomizerState = {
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

export type VisualGradientRandomizerLocks = {
  ageLength: boolean;
  ageLoop: boolean;
  agePalette: boolean;
  trailLength: boolean;
  trailLoop: boolean;
  trailPalette: boolean;
};

type GradientLayer = 'age' | 'trails';

// An Age or Trails shuffle's patch. A style shuffle carries the style,
// variant, and edge it rolled, so the controls can name them. `palette` is the
// layer's swatches after the shuffle, for the generation context: the ones a
// style shuffle drew, or an Active recipe reroll's. A locked palette
// never changes (null).
export type LayerGradientPatch = {
  patch: Partial<VisualGradientRandomizerState>;
  roll: LayerGradientRoll | null;
  palette: LayerPalette | null;
};

export function createRandomAgeGradientPatch(
  state: VisualGradientRandomizerState,
  locks: VisualGradientRandomizerLocks,
  selection: AgeLayerRandomizerStyleSelection,
  visualGenerationContext: VisualGenerationContext,
  instrumentId: RandomizerInstrumentId,
  // Grid scale for the rolled length; Volume passes 1.
  lengthScale: number,
): LayerGradientPatch {
  return createLayerShufflePatch(
    state,
    locks,
    'age',
    selection,
    visualGenerationContext,
    instrumentId,
    lengthScale,
  );
}

export function createRandomAgeGradientStopColorsPatch(
  state: VisualGradientRandomizerState,
): Partial<VisualGradientRandomizerState> {
  return {
    ageGradientStops: createRandomAgeGradientStopColors({
      backgroundColor: state.backgroundColor,
      stops: state.ageGradientStops,
    }),
  };
}

export function createRandomTrailGradientPatch(
  state: VisualGradientRandomizerState,
  locks: VisualGradientRandomizerLocks,
  selection: TrailLayerRandomizerStyleSelection,
  visualGenerationContext: VisualGenerationContext,
  instrumentId: RandomizerInstrumentId,
  // Grid scale for the rolled length; Volume passes 1.
  lengthScale: number,
): LayerGradientPatch {
  return createLayerShufflePatch(
    state,
    locks,
    'trails',
    selection,
    visualGenerationContext,
    instrumentId,
    lengthScale,
  );
}

export function createRandomTrailGradientStopColorsPatch(
  state: VisualGradientRandomizerState,
): Partial<VisualGradientRandomizerState> {
  return {
    trailGradientStops: createRandomTrailGradientStopColors({
      backgroundColor: state.backgroundColor,
      stops: state.trailGradientStops,
    }),
  };
}

// Refractory takes its colors from the swatches Age and Trails use: Active
// recipe rerolls through the style's refractory bridge, style shuffles
// through their own paths.
export function createRandomRefractoryGradientPatch(
  state: VisualGradientRandomizerState,
  stateCount: number,
  selection: RefractoryLayerRandomizerStyleSelection,
  visualGenerationContext: VisualGenerationContext,
  instrumentId: RandomizerInstrumentId,
): Partial<VisualGradientRandomizerState> {
  const swatches = getUsedSwatchColors(visualGenerationContext.palette, {
    age: state.ageGradientStops,
    trails: state.trailGradientStops,
  });

  if (usesVisualGenerationContext(selection)) {
    return {
      refractoryGradientStops: createVisualFamilyRefractoryGradient({
        ageGradientStops: state.ageGradientStops,
        backgroundColor: state.backgroundColor,
        bridge: getRecipeRefractoryBridge(visualGenerationContext.familyStrategy),
        monoColor: state.monoColor,
        paletteMode: visualGenerationContext.tonal ? 'tonal' : 'color',
        stateCount,
        swatches,
        trailGradientStops: state.trailGradientStops,
        trailLength: state.trailLength,
        trailLoop: state.trailLoop,
        trailOnset: state.trailOnset,
      }),
    };
  }

  const visual = createRandomRefractoryLayerGradient({
    instrumentId,
    ageGradientStops: state.ageGradientStops,
    swatches,
    style: selection === 'any' ? undefined : selection,
    backgroundColor: state.backgroundColor,
    monoColor: state.monoColor,
    stateCount,
    trailGradientStops: state.trailGradientStops,
    trailLength: state.trailLength,
    trailLoop: state.trailLoop,
    trailOnset: state.trailOnset,
  });

  return {
    refractoryGradientStops: visual.refractoryGradientStops,
  };
}

export function createRandomRefractoryGradientStopColorsPatch(
  state: VisualGradientRandomizerState,
  stateCount: number,
  instrumentId: RandomizerInstrumentId,
): Partial<VisualGradientRandomizerState> {
  return {
    refractoryGradientStops: createRandomRefractoryLayerGradientStopColors({
      instrumentId,
      ageGradientStops: state.ageGradientStops,
      backgroundColor: state.backgroundColor,
      monoColor: state.monoColor,
      stateCount,
      stops: state.refractoryGradientStops,
      trailGradientStops: state.trailGradientStops,
      trailLength: state.trailLength,
      trailLoop: state.trailLoop,
      trailOnset: state.trailOnset,
    }),
  };
}

export function isLayerPaletteLocked(
  locks: Pick<VisualGradientRandomizerLocks, 'agePalette' | 'trailPalette'>,
  layer: GradientLayer,
) {
  return layer === 'age' ? locks.agePalette : locks.trailPalette;
}

// A style shuffle draws from the layer's swatches when its palette is
// locked; otherwise the colors it draws become the layer's swatches.
function createLayerShufflePatch(
  state: VisualGradientRandomizerState,
  locks: VisualGradientRandomizerLocks,
  layer: GradientLayer,
  selection: AgeLayerRandomizerStyleSelection,
  visualGenerationContext: VisualGenerationContext,
  instrumentId: RandomizerInstrumentId,
  lengthScale: number,
): LayerGradientPatch {
  if (usesVisualGenerationContext(selection)) {
    return createRecipeLayerPatch(
      state,
      locks,
      layer,
      visualGenerationContext,
      lengthScale,
    );
  }

  const paletteLocked = isLayerPaletteLocked(locks, layer);
  const visual = createRandomLayerGradient({
    instrumentId,
    layer,
    backgroundColor: state.backgroundColor,
    sourceColors: paletteLocked
      ? getPaletteColors(visualGenerationContext.palette[layer])
      : undefined,
    style: selection === 'any' ? undefined : selection,
  });

  return {
    patch: createLayerPatch(
      layer,
      visual.gradientStops,
      scalePhaseLength(visual.length, lengthScale),
      visual.loop,
      locks,
    ),
    roll: toLayerGradientRoll(visual),
    palette: paletteLocked
      ? null
      : createLayerPalette(
          visual.swatches,
          state.backgroundColor,
          visual.pastel,
        ),
  };
}

// Runs the active recipe for one layer, keeping its swatches
// when its palette is locked.
function createRecipeLayerPatch(
  state: VisualGradientRandomizerState,
  locks: VisualGradientRandomizerLocks,
  layer: GradientLayer,
  visualGenerationContext: VisualGenerationContext,
  lengthScale: number,
): LayerGradientPatch {
  const paletteLocked = isLayerPaletteLocked(locks, layer);
  const visual = createRecipeLayerGradient({
    strategy: visualGenerationContext.familyStrategy,
    layer,
    backgroundColor: state.backgroundColor,
    palette: visualGenerationContext.palette,
    keepPalette: paletteLocked,
    tonal: visualGenerationContext.tonal,
  });

  return {
    patch: createLayerPatch(
      layer,
      visual.gradientStops,
      scalePhaseLength(visual.length, lengthScale),
      visual.loop,
      locks,
    ),
    roll: null,
    palette: paletteLocked ? null : visual.palette,
  };
}

function createLayerPatch(
  layer: GradientLayer,
  gradientStops: AgeGradientStop[],
  length: number,
  loop: boolean,
  locks: VisualGradientRandomizerLocks,
): Partial<VisualGradientRandomizerState> {
  return layer === 'age'
    ? {
        ageGradientStops: gradientStops,
        ...(locks.ageLength ? {} : { ageLength: length }),
        ...(locks.ageLoop ? {} : { ageLoop: loop }),
      }
    : {
        trailGradientStops: gradientStops,
        ...(locks.trailLength ? {} : { trailLength: length }),
        ...(locks.trailLoop ? {} : { trailLoop: loop }),
      };
}

function toLayerGradientRoll({
  edge,
  gradientStops,
  style,
  variant,
}: LayerGradientRoll): LayerGradientRoll {
  return { edge, gradientStops, style, variant };
}
