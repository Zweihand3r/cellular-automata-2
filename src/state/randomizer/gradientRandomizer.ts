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
  usesActiveVisualStyle,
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
import type { ResolvedVisualStyle } from '../../visual/resolvedVisualStyle';
import type { InstrumentState } from '../instrument/instrumentTypes';
import type {
  RandomizerLocks,
} from './randomizerTypes';

export function createRandomAgeGradientPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  selection: AgeLayerRandomizerStyleSelection,
  useVisualColors: boolean,
  activeVisualStyle: ResolvedVisualStyle,
): Partial<InstrumentState> {
  if (usesActiveVisualStyle(selection)) {
    return createRandomVisualFamilyLayerPatch(
      state,
      locks,
      'age',
      activeVisualStyle,
      useVisualColors,
    );
  }

  const visual = createRandomAgeGradient({
    backgroundColor: state.backgroundColor,
    sourceColors: useVisualColors
      ? activeVisualStyle.layerColors.age
      : undefined,
    style: selection === 'any' ? undefined : selection,
  });

  return {
    ageGradientStops: visual.ageGradientStops,
    ...(locks.ageLength ? {} : { ageLength: visual.ageLength }),
    ...(locks.ageLoop ? {} : { ageLoop: visual.ageLoop }),
  };
}

export function createRandomAgeGradientStopColorsPatch(
  state: InstrumentState,
): Partial<InstrumentState> {
  return {
    ageGradientStops: createRandomAgeGradientStopColors({
      backgroundColor: state.backgroundColor,
      stops: state.ageGradientStops,
    }),
  };
}

export function createRandomTrailGradientPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  selection: TrailLayerRandomizerStyleSelection,
  useVisualColors: boolean,
  activeVisualStyle: ResolvedVisualStyle,
): Partial<InstrumentState> {
  if (usesActiveVisualStyle(selection)) {
    return createRandomVisualFamilyLayerPatch(
      state,
      locks,
      'trails',
      activeVisualStyle,
      useVisualColors,
    );
  }

  const visual = createRandomTrailGradient({
    backgroundColor: state.backgroundColor,
    sourceColors: useVisualColors
      ? activeVisualStyle.layerColors.trails
      : undefined,
    style: selection === 'any' ? undefined : selection,
  });

  return {
    trailGradientStops: visual.trailGradientStops,
    ...(locks.trailLength ? {} : { trailLength: visual.trailLength }),
    ...(locks.trailLoop ? {} : { trailLoop: visual.trailLoop }),
  };
}

export function createRandomTrailGradientStopColorsPatch(
  state: InstrumentState,
): Partial<InstrumentState> {
  return {
    trailGradientStops: createRandomTrailGradientStopColors({
      backgroundColor: state.backgroundColor,
      stops: state.trailGradientStops,
    }),
  };
}

export function createRandomRefractoryGradientPatch(
  state: InstrumentState,
  selection: RefractoryLayerRandomizerStyleSelection,
  useVisualColors: boolean,
  activeVisualStyle: ResolvedVisualStyle,
): Partial<InstrumentState> {
  if (usesActiveVisualStyle(selection)) {
    return createRandomVisualFamilyLayerPatch(
      state,
      undefined,
      'refractory',
      activeVisualStyle,
      useVisualColors,
    );
  }

  const visual = createRandomRefractoryLayerGradient({
    ageGradientStops: state.ageGradientStops,
    sourceColors: useVisualColors
      ? activeVisualStyle.layerColors.refractory
      : undefined,
    style: selection === 'any' ? undefined : selection,
    backgroundColor: state.backgroundColor,
    monoColor: state.monoColor,
    stateCount: state.rule.stateCount,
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
  state: InstrumentState,
): Partial<InstrumentState> {
  return {
    refractoryGradientStops: createRandomRefractoryLayerGradientStopColors({
      ageGradientStops: state.ageGradientStops,
      backgroundColor: state.backgroundColor,
      monoColor: state.monoColor,
      stateCount: state.rule.stateCount,
      stops: state.refractoryGradientStops,
      trailGradientStops: state.trailGradientStops,
      trailLength: state.trailLength,
      trailLoop: state.trailLoop,
      trailOnset: state.trailOnset,
    }),
  };
}

function createRandomVisualFamilyLayerPatch(
  state: InstrumentState,
  locks: RandomizerLocks | undefined,
  layer: 'age' | 'refractory' | 'trails',
  resolution: ResolvedVisualStyle,
  useVisualColors: boolean,
): Partial<InstrumentState> {
  switch (layer) {
    case 'age': {
      const visual = createRandomVisualFamilyLayerGradient({
        backgroundColor: state.backgroundColor,
        layer,
        resolution,
      });

      return {
        ageGradientStops: useVisualColors
          ? applyReusableGradientColors(
              visual.gradientStops,
              resolution.layerColors.age,
              { preservedColors: [state.backgroundColor] },
            )
          : visual.gradientStops,
        ...(locks?.ageLength ? {} : { ageLength: visual.length }),
        ...(locks?.ageLoop ? {} : { ageLoop: visual.loop }),
      };
    }
    case 'refractory': {
      const rememberedColors = resolution.layerColors.refractory;
      const rememberedInteriorColors = rememberedColors.length > 2
        ? rememberedColors.slice(1, -1)
        : rememberedColors;
      const gradientStops = createVisualFamilyRefractoryGradient({
        ageGradientStops: state.ageGradientStops,
        backgroundColor: state.backgroundColor,
        monoColor: state.monoColor,
        stateCount: state.rule.stateCount,
        strategy: resolution.strategy,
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
    case 'trails': {
      const visual = createRandomVisualFamilyLayerGradient({
        backgroundColor: state.backgroundColor,
        layer,
        resolution,
      });

      return {
        trailGradientStops: useVisualColors
          ? applyReusableGradientColors(
              visual.gradientStops,
              resolution.layerColors.trails,
              { preservedColors: [state.backgroundColor] },
            )
          : visual.gradientStops,
        ...(locks?.trailLength ? {} : { trailLength: visual.length }),
        ...(locks?.trailLoop ? {} : { trailLoop: visual.loop }),
      };
    }
  }
}
