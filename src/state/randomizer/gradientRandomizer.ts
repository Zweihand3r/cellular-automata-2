import type { RandomizerInstrumentId } from '../../constants/randomizerConfig';
import {
  createRandomAgeGradient,
  createRandomAgeGradientStopColors,
} from '../../visual/ageGradientRandomizer';
import {
  createRandomTrailGradient,
  createRandomTrailGradientStopColors,
} from '../../visual/trailGradientRandomizer';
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
  createRandomVisualFamilyLayerGradient,
} from '../../visual/visualFamilyLayerGenerator';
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

export function createRandomAgeGradientPatch(
  state: VisualGradientRandomizerState,
  locks: VisualGradientRandomizerLocks,
  selection: AgeLayerRandomizerStyleSelection,
  useVisualColors: boolean,
  visualGenerationContext: VisualGenerationContext,
  instrumentId: RandomizerInstrumentId,
  // Grid scale for the rolled length; Volume passes 1.
  lengthScale: number,
): Partial<VisualGradientRandomizerState> {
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

  const visual = createRandomAgeGradient({
    instrumentId,
    backgroundColor: state.backgroundColor,
    sourceColors: useVisualColors
      ? visualGenerationContext.layerColors.age
      : undefined,
    style: selection === 'any' ? undefined : selection,
  });

  return {
    ageGradientStops: visual.ageGradientStops,
    ...(locks.ageLength
      ? {}
      : { ageLength: scalePhaseLength(visual.ageLength, lengthScale) }),
    ...(locks.ageLoop ? {} : { ageLoop: visual.ageLoop }),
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
): Partial<VisualGradientRandomizerState> {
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

  const visual = createRandomTrailGradient({
    instrumentId,
    backgroundColor: state.backgroundColor,
    sourceColors: useVisualColors
      ? visualGenerationContext.layerColors.trails
      : undefined,
    style: selection === 'any' ? undefined : selection,
  });

  return {
    trailGradientStops: visual.trailGradientStops,
    ...(locks.trailLength
      ? {}
      : { trailLength: scalePhaseLength(visual.trailLength, lengthScale) }),
    ...(locks.trailLoop ? {} : { trailLoop: visual.trailLoop }),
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
      monoColor: state.monoColor,
      stateCount,
      strategy: visualGenerationContext.familyStrategy,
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

function createRandomVisualFamilyLayerPatch(
  state: VisualGradientRandomizerState,
  locks: VisualGradientRandomizerLocks,
  layer: 'age' | 'trails',
  visualGenerationContext: VisualGenerationContext,
  useVisualColors: boolean,
  lengthScale: number,
): Partial<VisualGradientRandomizerState> {
  switch (layer) {
    case 'age': {
      const visual = createRandomVisualFamilyLayerGradient({
        backgroundColor: state.backgroundColor,
        layer,
        generationContext: visualGenerationContext,
      });

      return {
        ageGradientStops: useVisualColors
          ? applyReusableGradientColors(
              visual.gradientStops,
              visualGenerationContext.layerColors.age,
              { preservedColors: [state.backgroundColor] },
            )
          : visual.gradientStops,
        ...(locks.ageLength
          ? {}
          : { ageLength: scalePhaseLength(visual.length, lengthScale) }),
        ...(locks.ageLoop ? {} : { ageLoop: visual.loop }),
      };
    }
    case 'trails': {
      const visual = createRandomVisualFamilyLayerGradient({
        backgroundColor: state.backgroundColor,
        layer,
        generationContext: visualGenerationContext,
      });

      return {
        trailGradientStops: useVisualColors
          ? applyReusableGradientColors(
              visual.gradientStops,
              visualGenerationContext.layerColors.trails,
              { preservedColors: [state.backgroundColor] },
            )
          : visual.gradientStops,
        ...(locks.trailLength
          ? {}
          : { trailLength: scalePhaseLength(visual.length, lengthScale) }),
        ...(locks.trailLoop ? {} : { trailLoop: visual.loop }),
      };
    }
  }
}
