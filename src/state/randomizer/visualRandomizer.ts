import { RANDOMIZER_CONFIG } from '../../constants/randomizerConfig';
import { FRACTALS_VISUAL_TRAIL_LENGTH_RANGE } from '../../constants/visualPresets';
import { randomInteger } from '../../utilities/randomUtils';
import type { VisualLayers } from '../../constants/visualLayers';
import {
  getPhaseLengthScale,
  rollPhaseLengthScale,
  scalePhaseLengths,
} from '../../visual/phaseLengthScale';
import {
  createTonalGradientVisual,
  type TonalGradientStyleId,
  type TonalGradientStyleSelection,
} from '../../visual/tonalGradientGenerator';
import {
  createVisualFamilyRefractoryGradient,
  type VisualFamilyRefractoryBridgeId,
} from '../../visual/visualFamilyRefractoryGenerator';
import type { InstrumentState } from '../instrument/instrumentTypes';
import {
  selectIndexedLineageControlsAvailable,
  selectMaximumActiveRuleStateCount,
} from '../instrument/selectors';
import { getRecipeLeadLayer } from '../../visual/visualRecipeGenerator';
import {
  createRandomVisualFamilyPatch,
  resolveVisualFamilyStrategy,
  type VisualFamilyGenerationPlan,
} from './visualFamilyRandomizer';
import type {
  InstrumentRandomizerFocus,
  RandomizerLocks,
  VisualRandomizerOverride,
} from './randomizerTypes';
import {
  createRandomRegionBComposition,
  createRandomVisualComposition,
  createTonalVisualComposition,
  resolveRandomTrailOnset,
} from './visualCompositionRandomizer';

const TONAL_REFRACTORY_STYLES: Record<
  TonalGradientStyleId,
  VisualFamilyRefractoryBridgeId
> = {
  contrast: 'polarity',
  echo: 'flare-echo',
  fade: 'burn-in',
  flare: 'flare-echo',
  'flare-echo': 'flare-echo',
  'loop-fade': 'loop-fade',
  pulse: 'cycle',
  rise: 'rise-fall',
  'rise-fall': 'rise-fall',
};

// Global and section rolls ignore the Recipe and Tonal style
// selectors. Each focus shapes the look through its own weights for layer
// composition and recipe; the composition keeps the recipe's lead layer on,
// and the chosen style keeps its own timing.
export function createGlobalVisualPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  instrumentFocus: InstrumentRandomizerFocus,
  visualRandomizerOverride: VisualRandomizerOverride,
  visualFamilyPlan?: VisualFamilyGenerationPlan,
): Partial<InstrumentState> {
  if (
    visualRandomizerOverride === 'lineage-tonal' &&
    selectIndexedLineageControlsAvailable(state)
  ) {
    return createLineageTonalGradientPatch(
      state,
      locks,
      'any',
      instrumentFocus,
    );
  }

  return createRandomVisualPatch(
    state,
    locks,
    instrumentFocus,
    visualFamilyPlan,
  );
}

export function createLineageTonalGradientPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  style: TonalGradientStyleSelection,
  focus: InstrumentRandomizerFocus = 'random',
): Partial<InstrumentState> {
  const stateCount = selectMaximumActiveRuleStateCount(state);
  const backgroundColor = locks.backgroundColor
    ? state.backgroundColor
    : undefined;
  // Scale before the refractory gradient reads the trail length.
  const visual = scalePhaseLengths(
    createTonalGradientVisual({
      backgroundColor,
      style,
      styleWeights: RANDOMIZER_CONFIG['2d'].visual.tonal.styleWeights[focus],
      purpose: 'lineage',
    }),
    rollPhaseLengthScale(state.gridMetrics),
  );
  const composition = locks.composition
    ? {
        trailOnset: state.trailOnset,
        visualLayers: state.visualLayers,
      }
    : createTonalVisualComposition({
        afterRefractoryChance:
          RANDOMIZER_CONFIG['2d'].visual.afterRefractoryChance[focus],
        baseCompositionId: visual.baseCompositionId,
        currentTrailOnset: state.trailOnset,
        stateCount,
      });
  const trailOnset = locks.trailOnset
    ? state.trailOnset
    : composition.trailOnset;
  const refractoryGradientStops = createVisualFamilyRefractoryGradient({
    ageGradientStops: visual.ageGradientStops,
    backgroundColor: visual.backgroundColor,
    monoColor: visual.monoColor,
    paletteMode: 'tonal',
    stateCount,
    bridge: TONAL_REFRACTORY_STYLES[visual.style],
    trailGradientStops: visual.trailGradientStops,
    trailLength: visual.trailLength,
    trailLoop: visual.trailLoop,
    trailOnset,
  });

  return {
    ...(!locks.backgroundColor && visual.backgroundColor !== state.backgroundColor
      ? { backgroundColor: visual.backgroundColor }
      : {}),
    monoColor: visual.monoColor,
    ...(!locks.composition
      ? { visualLayers: { ...composition.visualLayers } }
      : {}),
    ...(!locks.composition && !locks.trailOnset ? { trailOnset } : {}),
    lineageColorEnabled: true,
    lineageMixAmount: 1,
    ageGradientStops: visual.ageGradientStops,
    ...(locks.ageLength ? {} : { ageLength: visual.ageLength }),
    ...(locks.ageLoop ? {} : { ageLoop: visual.ageLoop }),
    refractoryGradientStops,
    trailGradientStops: visual.trailGradientStops,
    ...(locks.trailLength ? {} : { trailLength: visual.trailLength }),
    ...(locks.trailLoop ? {} : { trailLoop: visual.trailLoop }),
  };
}

function combineVisualLayers(
  first: VisualLayers,
  second: VisualLayers,
): VisualLayers {
  return {
    age: first.age || second.age,
    refractory: first.refractory || second.refractory,
    trails: first.trails || second.trails,
  };
}

function createRandomVisualPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  focus: InstrumentRandomizerFocus,
  visualFamilyPlan?: VisualFamilyGenerationPlan,
): Partial<InstrumentState> {
  const stateCount = selectMaximumActiveRuleStateCount(state);
  const strategy = visualFamilyPlan?.strategy
    ?? resolveVisualFamilyStrategy(
      'any',
      RANDOMIZER_CONFIG['2d'].visual.familyStrategyWeights[focus],
    );
  const afterRefractoryChance =
    RANDOMIZER_CONFIG['2d'].visual.afterRefractoryChance[focus];
  const { geometricStrobing } = RANDOMIZER_CONFIG['2d'].visual;
  const strobingRuleIds: readonly string[] = geometricStrobing.ruleIds;
  // Geometric's strobing presets are steadied by short trails.
  const steadied = focus === 'geometric'
    && strobingRuleIds.includes(state.rulePresetSource?.id ?? '');
  const compositionWeights = steadied
    ? geometricStrobing.compositionWeights
    : RANDOMIZER_CONFIG['2d'].visual.compositionWeights[focus];
  const composition = locks.composition
    ? {
        trailOnset: state.trailOnset,
        visualLayers: state.visualLayers,
      }
    : createRandomVisualComposition({
        afterRefractoryChance,
        currentTrailOnset: state.trailOnset,
        leadLayer: getRecipeLeadLayer(strategy),
        // Region A's own count; Region B filters by its own below.
        stateCount: state.rule.stateCount,
        weights: compositionWeights,
      });
  const regionBComposition =
    state.ruleSplit.enabled && !locks.regionBComposition
      ? createRandomRegionBComposition({
          current: state.regionBComposition,
          ownChance: RANDOMIZER_CONFIG['2d'].region.ownCompositionChance[focus],
          regionAVisualLayers: composition.visualLayers,
          stateCount: state.ruleSplit.secondaryRule.stateCount,
          weights: compositionWeights,
        })
      : state.regionBComposition;
  // Trail onset is shared, so Region B's own trails count toward it.
  const compositionTrailOnset =
    !locks.composition
    && state.ruleSplit.enabled
    && !regionBComposition.matchesRegionA
      ? resolveRandomTrailOnset(
          combineVisualLayers(
            composition.visualLayers,
            regionBComposition.visualLayers,
          ),
          state.trailOnset,
          afterRefractoryChance,
        )
      : composition.trailOnset;
  const trailOnset = locks.trailOnset
    ? state.trailOnset
    : compositionTrailOnset;
  const familyPatch = createRandomVisualFamilyPatch(
    state,
    locks,
    {
      instrumentId: '2d',
      backgroundColor: visualFamilyPlan?.backgroundColor,
      palette: visualFamilyPlan?.palette,
      preset: visualFamilyPlan?.preset,
      presetLengthScale: getPhaseLengthScale(state.gridMetrics),
      stateCount,
      strategy,
      trailOnset,
      lengthScale: rollPhaseLengthScale(state.gridMetrics),
    },
  );

  return {
    ...familyPatch,
    ...(!locks.composition
      ? { visualLayers: { ...composition.visualLayers } }
      : {}),
    ...(!locks.composition && !locks.trailOnset ? { trailOnset } : {}),
    ...(regionBComposition !== state.regionBComposition
      ? { regionBComposition }
      : {}),
    ...(steadied && !locks.trailLength
      ? { trailLength: randomInteger(...FRACTALS_VISUAL_TRAIL_LENGTH_RANGE) }
      : {}),
    ...(steadied && !locks.trailLoop ? { trailLoop: false } : {}),
  };
}
