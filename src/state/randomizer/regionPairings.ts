import {
  RANDOMIZER_CONFIG,
  type RegionPairingLook,
} from '../../constants/randomizerConfig';
import type { VisualCompositionId } from '../../constants/visualCompositions';
import type { VisualFamilyStrategyId } from '../../constants/visualPresets';
import type { VisualPresetId } from '../../constants/visualFamilyPresets';
import { isOppositeRule } from '../../simulation/rules/ruleOpposite';
import { getActiveRuleNeighborCount } from '../../simulation/rules/ruleNeighborhood';
import { pickWeightedKey, type Weights } from '../../utilities/randomUtils';
import type { InstrumentState } from '../instrument/instrumentTypes';
import { hasCoronaBoilingRule } from './coronaLook';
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
// opposite.
type RegionPairing = {
  insideRole: InstrumentRuleRollRole;
  outsideRole: InstrumentRuleRollRole | 'opposite';
  look: RegionPairingLook;
  compositionWeights: Weights<VisualCompositionId>;
  familyStrategyWeights: Weights<VisualFamilyStrategyId>;
  presetChance?: number;
  presetBoosts?: Partial<Record<VisualPresetId, number>>;
};

const PAIRINGS: Readonly<Record<RegionPairingId, RegionPairing>> =
  RANDOMIZER_CONFIG['2d'].regionPairing.pairings;

export function getRegionPairing(pairing: RegionPairingId): RegionPairing {
  return PAIRINGS[pairing];
}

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
    default:
      return 'corona';
  }
}

// A locked layout keeps its own pairing; otherwise the selection, or Any's
// weights. Mirror needs to set Region B's rule and a binary Region A, so it
// rolls only then; otherwise, even when selected, the roll picks another
// pairing by Any's weights.
export function pickRegionPairing(
  selection: RegionPairingSelection,
  state: Pick<InstrumentState, 'rule' | 'ruleNeighborhoodMask' | 'ruleSplit'>,
  locks: RandomizerLocks,
): RegionPairingId {
  if (locks.regionLayout) {
    return inferRegionPairing(state);
  }

  const canMirror = !locks.regionBRule
    && (!locks.rule || state.rule.stateCount === 2);

  if (selection !== 'any' && (selection !== 'mirror' || canMirror)) {
    return selection;
  }

  return pickWeightedKey(
    RANDOMIZER_CONFIG['2d'].regionPairing.weights,
    REGION_PAIRING_IDS.filter((pairing) => pairing !== 'mirror' || canMirror),
  );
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

// Visual preset odds: a Regions roll's pairing's when it sets them,
// otherwise the focus's.
export function getFocusPresetSettings(
  focus: InstrumentRandomizerFocus,
  pairing: RegionPairingId,
): {
  presetChance: number;
  presetBoosts: Partial<Record<VisualPresetId, number>>;
} {
  const { visual } = RANDOMIZER_CONFIG['2d'];
  const regionPairing = focus === 'regions' ? PAIRINGS[pairing] : undefined;

  return {
    presetChance: regionPairing?.presetChance ?? visual.presetChance[focus],
    presetBoosts: regionPairing?.presetBoosts ?? visual.presetBoosts[focus],
  };
}

// Recipe and composition weights: a Regions roll's pairing's, otherwise the
// focus's.
export function getFocusVisualWeights(
  focus: InstrumentRandomizerFocus,
  pairing: RegionPairingId,
): {
  compositionWeights: Weights<VisualCompositionId>;
  familyStrategyWeights: Weights<VisualFamilyStrategyId>;
} {
  if (focus === 'regions') {
    return PAIRINGS[pairing];
  }

  const { visual } = RANDOMIZER_CONFIG['2d'];

  return {
    compositionWeights: visual.compositionWeights[focus],
    familyStrategyWeights: visual.familyStrategyWeights[focus],
  };
}
