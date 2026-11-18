import { RANDOMIZER_CONFIG } from '../../constants/randomizerConfig';
import { pickWeightedKey } from '../../utilities/randomUtils';
import {
  getRuleNeighborhoodId,
  isStandardRuleNeighborhoodId,
  type RuleNeighborhoodMask,
  type StandardRuleNeighborhoodId,
} from '../../simulation/rules/ruleNeighborhood';
import type {
  InstrumentRandomizerFocus,
  RandomizerLocks,
} from './randomizerTypes';

// A 2D focus supports the standard neighbourhoods its config gives weight;
// Random supports every neighbourhood, custom masks included. Free
// neighbourhood rolls only land on supported ones, and a roll that keeps an
// unsupported one uses Random for every section it rolls, so focus seeds
// and visuals never pair with rules the focus was not tuned for.
export function isFocusSupportedInNeighborhood(
  focus: InstrumentRandomizerFocus,
  mask: RuleNeighborhoodMask,
) {
  if (focus === 'random') {
    return true;
  }

  const neighborhoodId = getRuleNeighborhoodId(mask);

  return isStandardRuleNeighborhoodId(neighborhoodId)
    && RANDOMIZER_CONFIG['2d'].rule.neighborhoodWeights[focus][neighborhoodId] > 0;
}

export function getFocusSupportedNeighborhoodIds(
  focus: InstrumentRandomizerFocus,
): StandardRuleNeighborhoodId[] {
  const weights = RANDOMIZER_CONFIG['2d'].rule.neighborhoodWeights[focus];

  return (Object.keys(weights) as StandardRuleNeighborhoodId[]).filter(
    (neighborhoodId) => weights[neighborhoodId] > 0,
  );
}

// The focus a roll uses: Random when the roll keeps a neighbourhood the
// focus does not support.
export function resolveRollFocus(
  focus: InstrumentRandomizerFocus,
  mask: RuleNeighborhoodMask,
  keepsNeighborhood: boolean,
): InstrumentRandomizerFocus {
  return keepsNeighborhood && !isFocusSupportedInNeighborhood(focus, mask)
    ? 'random'
    : focus;
}

// Any picks one focus per Randomize from `anyFocusWeights`, among the
// focuses that support the neighbourhood the roll keeps. Random supports
// every neighbourhood, so one is always eligible.
export function pickAnyFocus(
  mask: RuleNeighborhoodMask,
  keepsNeighborhood: boolean,
  random: () => number = Math.random,
): InstrumentRandomizerFocus {
  const weights = RANDOMIZER_CONFIG['2d'].anyFocusWeights;
  const eligible = (Object.keys(weights) as InstrumentRandomizerFocus[]).filter(
    (focus) => !keepsNeighborhood || isFocusSupportedInNeighborhood(focus, mask),
  );

  return pickWeightedKey(weights, eligible, random);
}

// Global rolls keep the neighbourhood when Rule or Neighborhood is locked.
// Seed and Visual section rolls always keep it; Rule section rolls keep it
// when Neighborhood is locked.
export function globalRollKeepsNeighborhood(locks: RandomizerLocks) {
  return locks.rule || locks.ruleNeighborhood;
}
