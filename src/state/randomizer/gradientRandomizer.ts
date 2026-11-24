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
import type { RecipePalette } from '../../visual/visualRecipePalette';
import { applyReusableGradientColors } from '../../visual/gradientColorReuse';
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
  trailLength: boolean;
  trailLoop: boolean;
};

// An Age or Trails shuffle's patch. A style shuffle carries the style,
// variant, and edge it rolled, so the controls can name them; an Active
// visual style reroll carries the style's palette with this layer's anchors
// drawn again, for the generation context.
export type LayerGradientPatch = {
  patch: Partial<VisualGradientRandomizerState>;
  roll: LayerGradientRoll | null;
  palette: RecipePalette | null;
};

export function createRandomAgeGradientPatch(
  state: VisualGradientRandomizerState,
  locks: VisualGradientRandomizerLocks,
  selection: AgeLayerRandomizerStyleSelection,
  useVisualColors: boolean,
  visualGenerationContext: VisualGenerationContext,
  instrumentId: RandomizerInstrumentId,
  // Grid scale for the rolled length; Volume passes 1.
  lengthScale: number,
): LayerGradientPatch {
  if (usesVisualGenerationContext(selection)) {
    return createRandomVisualFamilyLayerPatch(
      state,
      locks,
      'age',
      visualGenerationContext,
      useVisualColors,
      lengthScale,
    );
  }

  const visual = createRandomLayerGradient({
    instrumentId,
    layer: 'age',
    backgroundColor: state.backgroundColor,
    sourceColors: useVisualColors
      ? visualGenerationContext.layerColors.age
      : undefined,
    style: selection === 'any' ? undefined : selection,
  });

  return {
    patch: {
      ageGradientStops: visual.gradientStops,
      ...(locks.ageLength
        ? {}
        : { ageLength: scalePhaseLength(visual.length, lengthScale) }),
      ...(locks.ageLoop ? {} : { ageLoop: visual.loop }),
    },
    roll: toLayerGradientRoll(visual),
    palette: null,
  };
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
  useVisualColors: boolean,
  visualGenerationContext: VisualGenerationContext,
  instrumentId: RandomizerInstrumentId,
  // Grid scale for the rolled length; Volume passes 1.
  lengthScale: number,
): LayerGradientPatch {
  if (usesVisualGenerationContext(selection)) {
    return createRandomVisualFamilyLayerPatch(
      state,
      locks,
      'trails',
      visualGenerationContext,
      useVisualColors,
      lengthScale,
    );
  }

  const visual = createRandomLayerGradient({
    instrumentId,
    layer: 'trails',
    backgroundColor: state.backgroundColor,
    sourceColors: useVisualColors
      ? visualGenerationContext.layerColors.trails
      : undefined,
    style: selection === 'any' ? undefined : selection,
  });

  return {
    patch: {
      trailGradientStops: visual.gradientStops,
      ...(locks.trailLength
        ? {}
        : { trailLength: scalePhaseLength(visual.length, lengthScale) }),
      ...(locks.trailLoop ? {} : { trailLoop: visual.loop }),
    },
    roll: toLayerGradientRoll(visual),
    palette: null,
  };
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

export function createRandomRefractoryGradientPatch(
  state: VisualGradientRandomizerState,
  stateCount: number,
  selection: RefractoryLayerRandomizerStyleSelection,
  useVisualColors: boolean,
  visualGenerationContext: VisualGenerationContext,
  instrumentId: RandomizerInstrumentId,
): Partial<VisualGradientRandomizerState> {
  if (usesVisualGenerationContext(selection)) {
    const rememberedColors = visualGenerationContext.layerColors.refractory;
    const rememberedInteriorColors = rememberedColors.length > 2
      ? rememberedColors.slice(1, -1)
      : rememberedColors;
    const gradientStops = createVisualFamilyRefractoryGradient({
      ageGradientStops: state.ageGradientStops,
      backgroundColor: state.backgroundColor,
      bridge: getRecipeRefractoryBridge(visualGenerationContext.familyStrategy),
      monoColor: state.monoColor,
      stateCount,
      trailGradientStops: state.trailGradientStops,
      trailLength: state.trailLength,
      trailLoop: state.trailLoop,
      trailOnset: state.trailOnset,
    });

    return {
      refractoryGradientStops: useVisualColors
        ? applyReusableGradientColors(
            gradientStops,
            rememberedInteriorColors,
            { preserveEndpoints: true },
          )
        : gradientStops,
    };
  }

  const visual = createRandomRefractoryLayerGradient({
    instrumentId,
    ageGradientStops: state.ageGradientStops,
    sourceColors: useVisualColors
      ? visualGenerationContext.layerColors.refractory
      : undefined,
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

function toLayerGradientRoll({
  edge,
  gradientStops,
  style,
  variant,
}: LayerGradientRoll): LayerGradientRoll {
  return { edge, gradientStops, style, variant };
}

// Runs the active visual style's recipe for one layer. Linked colors recolor
// the result with the layer's remembered colors, so its palette stays.
function createRandomVisualFamilyLayerPatch(
  state: VisualGradientRandomizerState,
  locks: VisualGradientRandomizerLocks,
  layer: 'age' | 'trails',
  visualGenerationContext: VisualGenerationContext,
  useVisualColors: boolean,
  lengthScale: number,
): LayerGradientPatch {
  const visual = createRecipeLayerGradient({
    strategy: visualGenerationContext.familyStrategy,
    layer,
    backgroundColor: state.backgroundColor,
    palette: visualGenerationContext.palette,
  });
  const gradientStops = useVisualColors
    ? applyReusableGradientColors(
        visual.gradientStops,
        visualGenerationContext.layerColors[layer],
        { preservedColors: [state.backgroundColor] },
      )
    : visual.gradientStops;
  const length = scalePhaseLength(visual.length, lengthScale);

  return {
    patch: layer === 'age'
      ? {
          ageGradientStops: gradientStops,
          ...(locks.ageLength ? {} : { ageLength: length }),
          ...(locks.ageLoop ? {} : { ageLoop: visual.loop }),
        }
      : {
          trailGradientStops: gradientStops,
          ...(locks.trailLength ? {} : { trailLength: length }),
          ...(locks.trailLoop ? {} : { trailLoop: visual.loop }),
        },
    roll: null,
    palette: useVisualColors ? null : visual.palette,
  };
}
