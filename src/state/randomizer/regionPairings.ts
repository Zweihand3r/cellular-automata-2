import {
  RANDOMIZER_CONFIG,
  type RegionPairingConfig,
} from '../../constants/randomizerConfig';
import type { VisualCompositionId } from '../../constants/visualCompositions';
import type { VisualFamilyStrategyId } from '../../constants/visualPresets';
import type { VisualPresetId } from '../../constants/visualFamilyPresets';
import { isOppositeRule } from '../../simulation/rules/ruleOpposite';
import { getActiveRuleNeighborCount } from '../../simulation/rules/ruleNeighborhood';
import { pickWeightedKey, type Weights } from '../../utilities/randomUtils';
import type { MandalaShape } from '../../constants/mandalaRulePairs';
import type { RuleSplitSelector } from '../../simulation/rules/ruleSplit';
import type { InstrumentState } from '../instrument/instrumentTypes';
import type { SpecimenId } from '../../constants/specimens';
import { hasCoronaBoilingRule } from './coronaLook';
import { getSpecimenLook } from './specimenRandomizer';
import type {
  InstrumentRandomizerFocus,
  RandomizerLocks,
} from './randomizerTypes';
import {
  REGION_PAIRING_IDS,
  type InstrumentRuleRollRole,
  type RegionPairingId,
  type RegionPairingSelection,
} from './randomizerStrategyTypes';

// A Regions pairing: two rule roles across one layout, with its own seeds and
// look (`regionPairing` in randomizerConfig.ts). Each pairing draws its own
// layout (Corona an ellipse, Rivers cracks, Coast clustered noise or a wave
// coastline), so Seed, Visual, and Rule rolls read the board's pairing from
// its layout; only full rolls, which roll the layout, pick one. Mirror, on a
// line or a wave, is read from its rules instead: Region B runs Region A's
// opposite. Mandala draws rings or bands.
const PAIRINGS: Readonly<Record<RegionPairingId, RegionPairingConfig>> =
  RANDOMIZER_CONFIG['2d'].regionPairing.pairings;

export function getRegionPairing(pairing: RegionPairingId): RegionPairingConfig {
  return PAIRINGS[pairing];
}

type RegionPairingState = Pick<
  InstrumentState,
  'rule' | 'ruleNeighborhoodMask' | 'rulePresetSource' | 'ruleSplit'
>;

export function inferRegionPairing(
  state: Pick<InstrumentState, 'rule' | 'ruleNeighborhoodMask' | 'ruleSplit'>,
): RegionPairingId {
  if (isOppositeRule(
    state.rule,
    state.ruleSplit.secondaryRule,
    getActiveRuleNeighborCount(state.ruleNeighborhoodMask),
  )) {
    return 'mirror';
  }

  switch (state.ruleSplit.selector.layout) {
    case 'cracks':
      return 'rivers';
    case 'clustered-noise':
    case 'wave':
      return 'coast';
    case 'rings':
    case 'bands':
      return 'mandala';
    default:
      return 'corona';
  }
}

// A locked layout keeps its own pairing; otherwise the selection, or Any's
// weights. Mirror and Mandala set Region B's rule from Region A's: Mirror
// needs a binary Region A, Mandala one of its paired presets. They roll only
// then; otherwise, even when selected, the roll picks another pairing by
// Any's weights.
export function pickRegionPairing(
  selection: RegionPairingSelection,
  state: RegionPairingState,
  locks: RandomizerLocks,
): RegionPairingId {
  if (locks.regionLayout) {
    return inferRegionPairing(state);
  }

  const canRoll = (pairing: RegionPairingId) => {
    const { outsideRole, rulePairs } = PAIRINGS[pairing];

    if (outsideRole === 'opposite') {
      return !locks.regionBRule && (!locks.rule || state.rule.stateCount === 2);
    }

    return rulePairs === undefined || (
      !locks.regionBRule
      && (!locks.rule || Object.hasOwn(rulePairs, state.rulePresetSource?.id ?? ''))
    );
  };

  if (selection !== 'any' && canRoll(selection)) {
    return selection;
  }

  return pickWeightedKey(
    RANDOMIZER_CONFIG['2d'].regionPairing.weights,
    REGION_PAIRING_IDS.filter(canRoll),
  );
}

const CURATED_PRESET_IDS: Partial<Record<InstrumentRuleRollRole, readonly string[]>> =
  RANDOMIZER_CONFIG['2d'].rule.curatedPresetIds;

// Region B presets a pairing's rule pairs leave out for Region A's preset:
// all but its listed partners, and with a shape given (a Rule roll on a
// board that keeps its layout), those that do not cross it. A Region A
// preset not listed, or a pairing without pairs, leaves none out.
export function getRegionBExcludedPresetIds(
  pairing: RegionPairingId,
  state: Pick<InstrumentState, 'rulePresetSource'>,
  shape?: MandalaShape,
): readonly string[] {
  const { outsideRole, rulePairs } = PAIRINGS[pairing];
  const insideId = state.rulePresetSource?.id ?? '';

  if (
    outsideRole === 'opposite'
    || rulePairs === undefined
    || !Object.hasOwn(rulePairs, insideId)
  ) {
    return [];
  }

  const partners = rulePairs[insideId];

  return (CURATED_PRESET_IDS[outsideRole] ?? []).filter((id) => (
    !Object.hasOwn(partners, id)
    || (shape !== undefined && !partners[id].includes(shape))
  ));
}

// Region A presets with no partner crossing the board's shape, which a
// Rule roll keeping the layout leaves out.
export function getRegionAExcludedPresetIds(
  pairing: RegionPairingId,
  shape: MandalaShape,
): readonly string[] {
  const { rulePairs } = PAIRINGS[pairing];

  return rulePairs === undefined
    ? []
    : Object.entries(rulePairs)
        .filter(([, partners]) => !Object.values(partners).some(
          (shapes) => shapes.includes(shape),
        ))
        .map(([insideId]) => insideId);
}

// The board's Mandala shape: a rings shape, or bands at 0° (horizontal) or
// 90° (vertical); undefined for other layouts and angles.
export function getMandalaShape(
  selector: RuleSplitSelector,
): MandalaShape | undefined {
  if (selector.layout === 'rings') {
    return selector.shape;
  }

  if (selector.layout !== 'bands') {
    return undefined;
  }

  return selector.angleDegrees === 0 || selector.angleDegrees === 180
    ? 'horizontal-bands'
    : selector.angleDegrees === 90 ? 'vertical-bands' : undefined;
}

// The shapes the board's rule pair crossed; undefined (any shape) for a
// pairing without pairs or a pair it does not list.
export function getRegionPairRingShapes(
  pairing: RegionPairingId,
  state: Pick<InstrumentState, 'rulePresetSource' | 'ruleSplit'>,
): readonly MandalaShape[] | undefined {
  const partners = PAIRINGS[pairing].rulePairs?.[state.rulePresetSource?.id ?? ''];
  const partnerId = state.ruleSplit.secondaryRulePresetSource?.id ?? '';

  return partners && Object.hasOwn(partners, partnerId)
    ? partners[partnerId]
    : undefined;
}

// Region A's and Region B's rule roles: a Regions roll's pairing's, otherwise
// the focus for both.
export function getRegionRuleRoles(
  focus: InstrumentRandomizerFocus,
  pairing: RegionPairingId,
): {
  inside: InstrumentRuleRollRole;
  outside: InstrumentRuleRollRole | 'opposite';
} {
  return focus === 'regions'
    ? { inside: PAIRINGS[pairing].insideRole, outside: PAIRINGS[pairing].outsideRole }
    : { inside: focus, outside: focus };
}

// Recipes a kept Region A rule needs: a boiling Corona sun's Age must start
// on a colour, and Rivers' lava rolls only with its Fade looks.
export function getKeptInsideRecipeFilter(
  state: Pick<InstrumentState, 'rulePresetSource'>,
  pairing: RegionPairingId,
): readonly VisualFamilyStrategyId[] | undefined {
  const config = RANDOMIZER_CONFIG['2d'];
  const lavaIds: readonly string[] = config.rule.curatedPresetIds['rivers-lava'];

  if (pairing === 'corona' && hasCoronaBoilingRule(state)) {
    return config.visual.coronaBoilingRecipes;
  }

  if (pairing === 'rivers' && lavaIds.includes(state.rulePresetSource?.id ?? '')) {
    return config.regionPairing.rivers.lavaRecipes;
  }

  return undefined;
}

// Rivers' lava presets (`regionPairing.rivers.lavaPresetIds`), rolled only
// when the roll can grow lava: Region A's rule free (the preset then forces
// lava, instrumentRandomizer.ts) or already a lava rule.
export function getRiversLavaPresetSettings(): {
  presetChance: number;
  presetIds: readonly VisualPresetId[];
} {
  const { rivers } = RANDOMIZER_CONFIG['2d'].regionPairing;

  return {
    presetChance: rivers.lavaPresetChance,
    presetIds: rivers.lavaPresetIds,
  };
}

export function isRiversLavaPreset(preset: { id: string } | undefined) {
  const ids: readonly string[] = RANDOMIZER_CONFIG['2d'].regionPairing.rivers
    .lavaPresetIds;

  return preset !== undefined && ids.includes(preset.id);
}

export function filterRecipeWeights(
  weights: Weights<VisualFamilyStrategyId>,
  recipes: readonly VisualFamilyStrategyId[],
): Weights<VisualFamilyStrategyId> {
  return Object.fromEntries(
    Object.entries(weights).map(([strategy, weight]) => [
      strategy,
      recipes.includes(strategy as VisualFamilyStrategyId) ? weight : 0,
    ]),
  ) as Weights<VisualFamilyStrategyId>;
}

// Visual preset odds: a Regions roll's pairing's when it sets them, a
// Specimens roll's specimen's (which may list its own presets), otherwise the
// focus's.
export function getFocusPresetSettings(
  focus: InstrumentRandomizerFocus,
  pairing: RegionPairingId,
  specimenId?: SpecimenId,
): {
  presetChance: number;
  presetBoosts: Partial<Record<VisualPresetId, number>>;
  presetIds?: readonly VisualPresetId[];
} {
  const { visual } = RANDOMIZER_CONFIG['2d'];
  const regionPairing = focus === 'regions' ? PAIRINGS[pairing] : undefined;

  if (focus === 'specimens') {
    const look = getSpecimenLook(specimenId);

    return {
      presetChance: look.presetChance,
      presetBoosts: look.presetBoosts ?? {},
      presetIds: look.presetIds,
    };
  }

  return {
    presetChance: regionPairing?.presetChance ?? visual.presetChance[focus],
    presetBoosts: regionPairing?.presetBoosts ?? visual.presetBoosts[focus],
  };
}

// Recipe and composition weights: a Regions roll's pairing's, a Specimens
// roll's specimen's, otherwise the focus's.
export function getFocusVisualWeights(
  focus: InstrumentRandomizerFocus,
  pairing: RegionPairingId,
  specimenId?: SpecimenId,
): {
  compositionWeights: Weights<VisualCompositionId>;
  familyStrategyWeights: Weights<VisualFamilyStrategyId>;
} {
  if (focus === 'regions') {
    return PAIRINGS[pairing];
  }

  if (focus === 'specimens') {
    return getSpecimenLook(specimenId);
  }

  const { visual } = RANDOMIZER_CONFIG['2d'];

  return {
    compositionWeights: visual.compositionWeights[focus],
    familyStrategyWeights: visual.familyStrategyWeights[focus],
  };
}
