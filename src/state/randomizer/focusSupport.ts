import { RANDOMIZER_CONFIG } from '../../constants/randomizerConfig';
import {
  getRuleNeighborhoodId,
  isStandardRuleNeighborhoodId,
  type RuleNeighborhoodMask,
  type StandardRuleNeighborhoodId,
} from '../../simulation/rules/ruleNeighborhood';
import { pickAnyFocusFromPools, type AnyFocusPool } from './anyFocus';
import {
  INSTRUMENT_RANDOMIZER_FOCUS_GROUPS,
  type InstrumentRandomizerFocusSelection,
} from './randomizerStrategyTypes';
import type {
  InstrumentRandomizerFocus,
  RandomizerLocks,
} from './randomizerTypes';

const FORM_FOCUSES: ReadonlySet<InstrumentRandomizerFocus> = new Set(
  INSTRUMENT_RANDOMIZER_FOCUS_GROUPS.form,
);
const ANY_FOCUS_POOLS = {
  random: ['random'],
  ...INSTRUMENT_RANDOMIZER_FOCUS_GROUPS,
} satisfies Record<AnyFocusPool, readonly InstrumentRandomizerFocus[]>;

// A Pattern supports the standard neighbourhoods its config gives weight.
// Random and the Forms do not shape rules toward one behaviour, so they
// support every neighbourhood, custom masks included, except that
// Kaleidoscope needs a mirror-symmetric mask to keep its seeds symmetric and
// Regions, whose Corona pairs Moore 8 presets, supports its weighted ones
// like a Pattern.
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

  if (focus === 'random' || (FORM_FOCUSES.has(focus) && focus !== 'regions')) {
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

// Whether this roll can take a focus beyond its neighbourhood: Specimens
// also needs a board it can stage a pick on (specimenRandomizer.ts).
export type FocusRollCheck = (focus: InstrumentRandomizerFocus) => boolean;

const ANY_FOCUS_ROLLS: FocusRollCheck = () => true;

// The focus a roll uses: Random when the roll keeps a neighbourhood the
// focus does not support, or the roll cannot take it.
function resolveRollFocus(
  focus: InstrumentRandomizerFocus,
  mask: RuleNeighborhoodMask,
  keepsNeighborhood: boolean,
  canRoll: FocusRollCheck,
): InstrumentRandomizerFocus {
  return (keepsNeighborhood && !isFocusSupportedInNeighborhood(focus, mask))
    || !canRoll(focus)
    ? 'random'
    : focus;
}

// The focus a roll uses without picking one: the chosen focus (or its Random
// fallback), or under Any the last used focus while it supports a kept
// neighbourhood. Null means Any picks one. Focus-following section rolls pass
// the last used focus; full rolls pass null so Any always picks afresh. The
// Randomizer screen also uses it to name the focus its section buttons follow.
export function resolveKnownRollFocus(
  selection: InstrumentRandomizerFocusSelection,
  lastUsedFocus: InstrumentRandomizerFocus | null,
  mask: RuleNeighborhoodMask,
  keepsNeighborhood: boolean,
  canRoll: FocusRollCheck = ANY_FOCUS_ROLLS,
): InstrumentRandomizerFocus | null {
  if (selection !== 'any') {
    return resolveRollFocus(selection, mask, keepsNeighborhood, canRoll);
  }

  return lastUsedFocus !== null
    && (!keepsNeighborhood || isFocusSupportedInNeighborhood(lastUsedFocus, mask))
    && canRoll(lastUsedFocus)
    ? lastUsedFocus
    : null;
}

// Any picks one focus per Randomize by fixed shares (anyFocus.ts). Focuses
// that do not support the neighbourhood the roll keeps drop out, so a locked
// Von Neumann 4 does not hand Islands the whole Patterns share. Random
// supports every neighbourhood, so one focus is always eligible.
// With regions switched on (not a Regions roll's temporary ones), each
// focus's share is scaled by `anyFocusScalesWithRegions`. Focuses the roll
// cannot take (`canRoll`) drop out the same way.
export function pickAnyFocus(
  mask: RuleNeighborhoodMask,
  keepsNeighborhood: boolean,
  regionsOn: boolean,
  canRoll: FocusRollCheck = ANY_FOCUS_ROLLS,
  random: () => number = Math.random,
): InstrumentRandomizerFocus {
  const scales: Readonly<Partial<Record<InstrumentRandomizerFocus, number>>> =
    RANDOMIZER_CONFIG['2d'].anyFocusScalesWithRegions;

  return pickAnyFocusFromPools<InstrumentRandomizerFocus>(
    ANY_FOCUS_POOLS,
    RANDOMIZER_CONFIG['2d'].anyFocusGroupWeights,
    (focus) => (!keepsNeighborhood || isFocusSupportedInNeighborhood(focus, mask))
      && canRoll(focus),
    regionsOn ? scales : undefined,
    random,
  );
}

// Global rolls keep the neighbourhood when Rule or Neighborhood is locked.
// Seed and Visual section rolls always keep it; Rule section rolls keep it
// when Neighborhood is locked.
export function globalRollKeepsNeighborhood(locks: RandomizerLocks) {
  return locks.rule || locks.ruleNeighborhood;
}
