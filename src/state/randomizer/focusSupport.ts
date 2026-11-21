import { RANDOMIZER_CONFIG } from '../../constants/randomizerConfig';
import { pickWeightedKey } from '../../utilities/randomUtils';
import {
  getRuleNeighborhoodId,
  isStandardRuleNeighborhoodId,
  type RuleNeighborhoodMask,
  type StandardRuleNeighborhoodId,
} from '../../simulation/rules/ruleNeighborhood';
import {
  INSTRUMENT_RANDOMIZER_FOCUS_GROUPS,
  INSTRUMENT_RANDOMIZER_FOCUS_IDS,
  type InstrumentRandomizerFocusGroup,
} from './randomizerStrategyTypes';
import type {
  InstrumentRandomizerFocus,
  RandomizerLocks,
} from './randomizerTypes';

const FORM_FOCUSES: ReadonlySet<InstrumentRandomizerFocus> = new Set(
  INSTRUMENT_RANDOMIZER_FOCUS_GROUPS.form,
);
// Any's pools: Random alone, then each group.
const ANY_FOCUS_POOLS = {
  random: ['random'],
  ...INSTRUMENT_RANDOMIZER_FOCUS_GROUPS,
} satisfies Record<
  'random' | InstrumentRandomizerFocusGroup,
  readonly InstrumentRandomizerFocus[]
>;

// A Pattern supports the standard neighbourhoods its config gives weight.
// Random and the Forms do not shape rules toward one behaviour, so they
// support every neighbourhood, custom masks included, except that
// Kaleidoscope needs a mirror-symmetric mask to keep its seeds symmetric.
// Free neighbourhood rolls only land on supported ones, and a roll that keeps
// an unsupported one uses Random for every section it rolls, so Pattern seeds
// and visuals never pair with rules the Pattern was not tuned for.
export function isFocusSupportedInNeighborhood(
  focus: InstrumentRandomizerFocus,
  mask: RuleNeighborhoodMask,
) {
  if (focus === 'kaleidoscope') {
    return isMirrorSymmetricMask(mask);
  }

  if (focus === 'random' || FORM_FOCUSES.has(focus)) {
    return true;
  }

  const neighborhoodId = getRuleNeighborhoodId(mask);

  return isStandardRuleNeighborhoodId(neighborhoodId)
    && RANDOMIZER_CONFIG['2d'].rule.neighborhoodWeights[focus][neighborhoodId] > 0;
}

// Every standard neighbourhood is; a custom mask is when it holds each
// offset's left-right and top-bottom mirror.
function isMirrorSymmetricMask(mask: RuleNeighborhoodMask) {
  const offsets = new Set(mask.offsets.map(([x, y]) => `${x},${y}`));

  return mask.offsets.every(([x, y]) =>
    offsets.has(`${-x},${y}`) && offsets.has(`${x},${-y}`));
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

// Any picks one focus per Randomize. Each focus has a fixed share, its
// pool's `anyFocusGroupWeights` entry split evenly over the whole pool;
// focuses that do not support the neighbourhood the roll keeps then drop out,
// so the rest keep their odds relative to each other (a locked Von Neumann 4
// does not hand Domains the whole Patterns share). Random supports every
// neighbourhood, so one focus is always eligible.
export function pickAnyFocus(
  mask: RuleNeighborhoodMask,
  keepsNeighborhood: boolean,
  random: () => number = Math.random,
): InstrumentRandomizerFocus {
  const groupWeights = RANDOMIZER_CONFIG['2d'].anyFocusGroupWeights;
  const shares = {} as Record<InstrumentRandomizerFocus, number>;

  for (const pool of ['random', 'form', 'pattern'] as const) {
    for (const focus of ANY_FOCUS_POOLS[pool]) {
      shares[focus] = groupWeights[pool] / ANY_FOCUS_POOLS[pool].length;
    }
  }

  return pickWeightedKey(
    shares,
    INSTRUMENT_RANDOMIZER_FOCUS_IDS.filter((focus) =>
      !keepsNeighborhood || isFocusSupportedInNeighborhood(focus, mask)),
    random,
  );
}

// Global rolls keep the neighbourhood when Rule or Neighborhood is locked.
// Seed and Visual section rolls always keep it; Rule section rolls keep it
// when Neighborhood is locked.
export function globalRollKeepsNeighborhood(locks: RandomizerLocks) {
  return locks.rule || locks.ruleNeighborhood;
}
