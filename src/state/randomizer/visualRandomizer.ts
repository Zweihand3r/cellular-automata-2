import { RANDOMIZER_CONFIG } from '../../constants/randomizerConfig';
import { getVisualCompositionRecipe } from '../../constants/visualCompositions';
import { FRACTALS_VISUAL_TRAIL_LENGTH_RANGE } from '../../constants/visualPresets';
import { randomInteger } from '../../utilities/randomUtils';
import {
  getContrastRatio,
  mixHexColors,
  parseHexColor,
} from '../../utilities/colorUtils';
import {
  getFocusVisualWeights,
  getRegionPairing,
  inferRegionPairing,
} from './regionPairings';
import {
  areVisualLayersEqual,
  type RegionBComposition,
  type VisualLayers,
} from '../../constants/visualLayers';
import {
  getPhaseLengthScale,
  rollPhaseLengthScale,
  scalePhaseLengths,
} from '../../visual/phaseLengthScale';
import {
  createTonalGradientVisual,
  createTonalVisualPlan,
  type TonalVisualPlan,
} from '../../visual/tonalGradientGenerator';
import { createVisualFamilyRefractoryGradient } from '../../visual/visualFamilyRefractoryGenerator';
import { getActiveRuleNeighborCount } from '../../simulation/rules/ruleNeighborhood';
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
import type { SpecimenId } from '../../constants/specimens';
import type { PinnedLook } from '../../visual/visualFamilyRandomizer';
import { getCurrentSpecimenId, getSpecimenLook } from './specimenRandomizer';
import {
  createComplementaryRegionBLayers,
  createRandomRegionBComposition,
  createRandomVisualComposition,
  createTonalVisualComposition,
  resolveRandomTrailOnset,
} from './visualCompositionRandomizer';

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
  tonalPlan?: TonalVisualPlan,
): Partial<InstrumentState> {
  if (
    visualRandomizerOverride === 'lineage-tonal' &&
    selectIndexedLineageControlsAvailable(state)
  ) {
    return createLineageTonalGradientPatch(
      state,
      locks,
      tonalPlan ?? createTonalVisualPlan({
        backgroundColor: locks.backgroundColor
          ? state.backgroundColor
          : undefined,
        contrastChance: RANDOMIZER_CONFIG['2d'].visual.tonal.contrastChance,
        recipeWeights: getFocusVisualWeights(
          instrumentFocus,
          inferRegionPairing(state),
          getRollSpecimenId(state, instrumentFocus),
        ).familyStrategyWeights,
        selection: 'any',
      }),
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

// A lineage tonal look: a recipe's tonal version, or Contrast. The look's
// base layers (the recipe's lead layer, or both) take the place of the
// focus's composition weights, with Refractory added now and then.
export function createLineageTonalGradientPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  plan: TonalVisualPlan,
  focus: InstrumentRandomizerFocus = 'random',
): Partial<InstrumentState> {
  const stateCount = selectMaximumActiveRuleStateCount(state);
  // Scale before the refractory gradient reads the trail length. A
  // specimen's pinned loops and trail length hold here too (its Trails style
  // stays tonal).
  const pinned = getSpecimenPinnedLook(getRollSpecimenId(state, focus));
  const scaledVisual = scalePhaseLengths(
    createTonalGradientVisual(plan),
    rollPhaseLengthScale(state.gridMetrics),
  );
  const visual = {
    ...scaledVisual,
    ...(pinned?.ageLoop ? { ageLoop: true } : {}),
    ...(pinned?.trailLength !== undefined
      ? { trailLength: pinned.trailLength, trailLoop: false }
      : {}),
    ...(pinned?.trailLoop ? { trailLoop: true } : {}),
  };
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
    bridge: visual.bridge,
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

const NO_VISUAL_LAYERS: VisualLayers = { age: false, refractory: false, trails: false };
const AGE_ONLY_VISUAL_LAYERS: VisualLayers = { age: true, refractory: false, trails: false };

// Region B's layers as a pairing's look sets them, marked as matching
// Region A's when they are the same.
function createPairingRegionBComposition(
  visualLayers: VisualLayers,
  regionAVisualLayers: VisualLayers,
): RegionBComposition {
  return {
    matchesRegionA: areVisualLayersEqual(visualLayers, regionAVisualLayers),
    visualLayers: { ...visualLayers },
  };
}

// Corona's life outside (Region B) shows only Age or Base, tied to the sun's
// settled colour so the life reads as the sun's surface. Flow: an Age
// gradient that ends on its start colour (a closed loop) gives B Age, whose
// young life shows that start colour. Glow: any other Age gradient gives B
// Base drawn in the Age gradient's final colour, the sun's held colour;
// Base needs Alive on, so with it off B takes Age.
function createCoronaSurfacePatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  regionAVisualLayers: VisualLayers,
  ageGradientStops: InstrumentState['ageGradientStops'],
): Partial<InstrumentState> {
  const startColor = ageGradientStops[0]?.color.toLowerCase();
  const endColor = ageGradientStops[ageGradientStops.length - 1]?.color;
  const closedLoop = startColor !== undefined
    && endColor?.toLowerCase() === startColor;
  const glow = !closedLoop && endColor !== undefined && state.monoColorEnabled;
  const visualLayers = glow ? NO_VISUAL_LAYERS : AGE_ONLY_VISUAL_LAYERS;

  // A Glow sun holds its colour: a looped Age would cycle it back through
  // the gradient's start.
  return {
    regionBComposition: createPairingRegionBComposition(
      visualLayers,
      regionAVisualLayers,
    ),
    ...(glow ? { monoColor: endColor } : {}),
    ...(glow && !locks.ageLoop ? { ageLoop: false } : {}),
  };
}

// Rivers' outside follows its rule: bare ground (Majority Vote) shows
// nothing; life on the banks takes Corona's surface, so it reads as spray
// in the river's colour; overgrowth shows Base in a dim tint of the river's
// strongest colour, so the land reads under the river. With Alive off,
// overgrowth takes Age.
function createRiversOutsidePatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  regionAVisualLayers: VisualLayers,
  ageGradientStops: InstrumentState['ageGradientStops'],
  backgroundColor: string,
): Partial<InstrumentState> {
  const rivers = RANDOMIZER_CONFIG['2d'].regionPairing.rivers;
  const overgrowthIds: readonly string[] = rivers.overgrowthRuleIds;
  const outsideId = state.ruleSplit.secondaryRulePresetSource?.id ?? '';
  const withLayers = (visualLayers: VisualLayers) =>
    createPairingRegionBComposition(visualLayers, regionAVisualLayers);

  if (overgrowthIds.includes(outsideId)) {
    const background = parseHexColor(backgroundColor);
    const strongest = ageGradientStops.reduce<string | undefined>(
      (best, stop) => best === undefined
        || getContrastRatio(parseHexColor(stop.color), background)
          > getContrastRatio(parseHexColor(best), background)
        ? stop.color
        : best,
      undefined,
    );

    return state.monoColorEnabled && strongest !== undefined
      ? {
          regionBComposition: withLayers(NO_VISUAL_LAYERS),
          monoColor: mixHexColors(backgroundColor, strongest, 0.3),
        }
      : { regionBComposition: withLayers(AGE_ONLY_VISUAL_LAYERS) };
  }

  const lifeLike: readonly string[] = RANDOMIZER_CONFIG['2d'].rule.curatedPresetIds['rivers-outside']
    .filter((id) => id !== 'majority-vote' && !overgrowthIds.includes(id));

  return lifeLike.includes(outsideId)
    ? createCoronaSurfacePatch(state, locks, regionAVisualLayers, ageGradientStops)
    : { regionBComposition: withLayers(NO_VISUAL_LAYERS) };
}

// A rule that survives at every neighbour count never kills a cell, so it
// leaves no trails (H-trees, the without-Death rules).
function isDeathlessRule(
  rule: InstrumentState['rule'],
  ruleNeighborhoodMask: InstrumentState['ruleNeighborhoodMask'],
) {
  const maxNeighborCount = getActiveRuleNeighborCount(ruleNeighborhoodMask);
  const survival: readonly number[] = rule.survival;

  return Array.from({ length: maxNeighborCount + 1 }, (_, count) => count)
    .every((count) => survival.includes(count));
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

function getRollSpecimenId(
  state: InstrumentState,
  focus: InstrumentRandomizerFocus,
) {
  return focus === 'specimens' ? getCurrentSpecimenId(state) : undefined;
}

// A specimen may pin parts of its look: Age always looping (Spacefiller's
// moving rings), Trails always looping (the sqrt replicator's quiet blocks),
// and its Trails (guns: a short Fade tail behind each glider, unlooped and
// unscaled, from the roll's own Trails swatches). Presets keep
// their own unless the specimen's presets follow its look
// (`presetsFollowLook`).
function getSpecimenPinnedLook(
  specimenId: SpecimenId | undefined,
): PinnedLook | undefined {
  const look = specimenId === undefined ? undefined : getSpecimenLook(specimenId);

  if (
    !look
    || (!look.ageLoop && !look.trailLoop && !look.trailStyle
      && !look.trailLengthRange)
  ) {
    return undefined;
  }

  return {
    ageLoop: look.ageLoop,
    trailLoop: look.trailLoop,
    trailStyle: look.trailStyle,
    trailLength: look.trailLengthRange
      ? randomInteger(...look.trailLengthRange)
      : undefined,
  };
}

function createRandomVisualPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  focus: InstrumentRandomizerFocus,
  visualFamilyPlan?: VisualFamilyGenerationPlan,
): Partial<InstrumentState> {
  const stateCount = selectMaximumActiveRuleStateCount(state);
  // Regions rolls take their pairing's weights and look; the layout, rolled
  // just before, names the pairing (regionPairings.ts).
  const pairing = inferRegionPairing(state);
  // Specimens rolls take the staged specimen's look; the seed, rolled just
  // before, names it.
  const specimenId = getRollSpecimenId(state, focus);
  const focusWeights = getFocusVisualWeights(focus, pairing, specimenId);
  const specimenLook = specimenId === undefined
    ? undefined
    : getSpecimenLook(specimenId);
  // A specimen's own preset is tuned to it, so it brings its own layers,
  // unless its presets follow the look (then they take the rolled layers and
  // its pins, keeping only their colours).
  const specimenPreset = visualFamilyPlan?.preset
    && !specimenLook?.presetsFollowLook
    && specimenLook?.presetIds?.some(
      (id) => id === visualFamilyPlan.preset?.id,
    )
    ? visualFamilyPlan.preset
    : undefined;
  const strategy = visualFamilyPlan?.strategy
    ?? resolveVisualFamilyStrategy('any', focusWeights.familyStrategyWeights);
  const afterRefractoryChance =
    RANDOMIZER_CONFIG['2d'].visual.afterRefractoryChance[focus];
  const { geometricStrobing } = RANDOMIZER_CONFIG['2d'].visual;
  const strobingRuleIds: readonly string[] = geometricStrobing.ruleIds;
  // Geometric's strobing presets are steadied by short trails.
  const steadied = focus === 'geometric'
    && strobingRuleIds.includes(state.rulePresetSource?.id ?? '');
  // Base only draws nothing with Alive off, so Mirror, which leans on it,
  // then takes Age, and Specimens (the guns' Base only) leaves it out.
  const mirrorWithoutAlive = !state.monoColorEnabled
    && ((focus === 'regions' && pairing === 'mirror') || focus === 'specimens');
  // Trails alone shows nothing on a Mandala centre that never kills a cell.
  const deathlessMandalaCentre = focus === 'regions'
    && pairing === 'mandala'
    && isDeathlessRule(state.rule, state.ruleNeighborhoodMask);
  const compositionWeights = steadied
    ? geometricStrobing.compositionWeights
    : mirrorWithoutAlive
      ? { ...focusWeights.compositionWeights, 'base-only': 0 }
      : deathlessMandalaCentre
        ? { ...focusWeights.compositionWeights, trails: 0 }
        : focusWeights.compositionWeights;
  const composition = locks.composition
    ? {
        trailOnset: state.trailOnset,
        visualLayers: state.visualLayers,
      }
    : specimenPreset
      ? {
          trailOnset: specimenPreset.trailOnset,
          visualLayers: {
            ...getVisualCompositionRecipe(specimenPreset.compositionId)
              .visualLayers,
          },
        }
      : createRandomVisualComposition({
          afterRefractoryChance,
          currentTrailOnset: state.trailOnset,
          leadLayer: getRecipeLeadLayer(strategy),
          // Region A's own count; Region B filters by its own below.
          stateCount: state.rule.stateCount,
          weights: compositionWeights,
        });
  // A Regions pairing sets Region B's layers from its look (below), never
  // with trails of B's own, so its trail onset is Region A's.
  const pairingLook = focus === 'regions'
    && state.ruleSplit.enabled
    && !locks.regionBComposition
    ? getRegionPairing(pairing).look
    : undefined;
  // A matched pairing may complement Region A's layers in Region B instead.
  const regionBContrast = pairingLook === 'matched'
    ? getRegionPairing(pairing).regionBContrast
    : undefined;
  const regionBContrastLayers = regionBContrast
    ? createComplementaryRegionBLayers({
        contrast: regionBContrast,
        regionAVisualLayers: composition.visualLayers,
        stateCount: state.ruleSplit.secondaryRule.stateCount,
        trailsVisible: !isDeathlessRule(
          state.ruleSplit.secondaryRule,
          state.ruleNeighborhoodMask,
        ),
      })
    : undefined;
  const regionBComposition =
    state.ruleSplit.enabled && !locks.regionBComposition && !pairingLook
      ? createRandomRegionBComposition({
          current: state.regionBComposition,
          ownChance: RANDOMIZER_CONFIG['2d'].region.ownCompositionChance[focus],
          regionAVisualLayers: composition.visualLayers,
          stateCount: state.ruleSplit.secondaryRule.stateCount,
          weights: compositionWeights,
        })
      : state.regionBComposition;
  // Trail onset is shared, so Region B's own trails count toward it.
  const regionBOwnLayers = regionBContrastLayers
    ?? (!pairingLook && !regionBComposition.matchesRegionA
      ? regionBComposition.visualLayers
      : undefined);
  const compositionTrailOnset =
    !locks.composition
    && state.ruleSplit.enabled
    && regionBOwnLayers
      ? resolveRandomTrailOnset(
          combineVisualLayers(composition.visualLayers, regionBOwnLayers),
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
      pinned: visualFamilyPlan?.preset && !specimenLook?.presetsFollowLook
        ? undefined
        : getSpecimenPinnedLook(specimenId),
    },
  );

  const regionAVisualLayers = locks.composition
    ? state.visualLayers
    : composition.visualLayers;
  const ageGradientStops = familyPatch.ageGradientStops ?? state.ageGradientStops;
  const pairingPatch: Partial<InstrumentState> = pairingLook === 'surface'
    ? createCoronaSurfacePatch(state, locks, regionAVisualLayers, ageGradientStops)
    : pairingLook === 'rivers'
      ? createRiversOutsidePatch(
          state,
          locks,
          regionAVisualLayers,
          ageGradientStops,
          familyPatch.backgroundColor ?? state.backgroundColor,
        )
      : pairingLook === 'matched'
        ? {
            regionBComposition: createPairingRegionBComposition(
              regionBContrastLayers ?? regionAVisualLayers,
              regionAVisualLayers,
            ),
          }
        : {};

  return {
    ...familyPatch,
    ...(!locks.composition
      ? { visualLayers: { ...composition.visualLayers } }
      : {}),
    ...(!locks.composition && !locks.trailOnset ? { trailOnset } : {}),
    ...(regionBComposition !== state.regionBComposition
      ? { regionBComposition }
      : {}),
    ...pairingPatch,
    ...(steadied && !locks.trailLength
      ? { trailLength: randomInteger(...FRACTALS_VISUAL_TRAIL_LENGTH_RANGE) }
      : {}),
    ...(steadied && !locks.trailLoop ? { trailLoop: false } : {}),
  };
}
