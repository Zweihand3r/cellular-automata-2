import { RANDOMIZER_CONFIG } from '../../constants/randomizerConfig';
import { pickWeightedKey } from '../../utilities/randomUtils';
import {
  getRuleNeighborhoodId,
  isStandardRuleNeighborhoodId,
  type RuleNeighborhoodMask,
  type StandardRuleNeighborhoodId,
} from '../../simulation/rules/ruleNeighborhood';
import {
  INSTRUMENT_RANDOMIZER_FOCUS_IDS,
  INSTRUMENT_RANDOMIZER_VARIED_FOCUS_IDS,
  type InstrumentRandomizerFocusGroup,
} from './randomizerStrategyTypes';
import type {
  InstrumentRandomizerFocus,
  RandomizerLocks,
} from './randomizerTypes';

const VARIED_FOCUSES: ReadonlySet<InstrumentRandomizerFocus> = new Set(
  INSTRUMENT_RANDOMIZER_VARIED_FOCUS_IDS,
);
const ANY_FOCUS_GROUPS = {
  varied: INSTRUMENT_RANDOMIZER_VARIED_FOCUS_IDS,
  tuned: INSTRUMENT_RANDOMIZER_FOCUS_IDS.filter((focus) => !VARIED_FOCUSES.has(focus)),
} satisfies Record<
  InstrumentRandomizerFocusGroup,
  readonly InstrumentRandomizerFocus[]
>;

// A tuned 2D focus supports the standard neighbourhoods its config gives
// weight. Varied focuses do not shape rules toward one look, so they support
// every neighbourhood, custom masks included, except that Kaleidoscope needs
// a mirror-symmetric mask to keep its seeds symmetric. Free neighbourhood
// rolls only land on supported ones, and a roll that keeps an unsupported one
// uses Random for every section it rolls, so focus seeds and visuals never
// pair with rules the focus was not tuned for.
export function isFocusSupportedInNeighborhood(
  focus: InstrumentRandomizerFocus,
  mask: RuleNeighborhoodMask,
) {
  if (focus === 'kaleidoscope') {
    return isMirrorSymmetricMask(mask);
  }

  if (VARIED_FOCUSES.has(focus)) {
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
// group's `anyFocusGroupWeights` split evenly over the whole group; focuses
// that do not support the neighbourhood the roll keeps then drop out, so the
// rest keep their odds relative to each other (a locked Von Neumann 4 does
// not hand Domains the whole tuned half). Random supports every
// neighbourhood, so one focus is always eligible.
export function pickAnyFocus(
  mask: RuleNeighborhoodMask,
  keepsNeighborhood: boolean,
  random: () => number = Math.random,
): InstrumentRandomizerFocus {
  const groupWeights = RANDOMIZER_CONFIG['2d'].anyFocusGroupWeights;
  const shares = {} as Record<InstrumentRandomizerFocus, number>;

  for (const group of ['varied', 'tuned'] as const) {
    for (const focus of ANY_FOCUS_GROUPS[group]) {
      shares[focus] = groupWeights[group] / ANY_FOCUS_GROUPS[group].length;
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
