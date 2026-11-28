import { RANDOMIZER_CONFIG, type RandomizerInstrumentId } from '../../constants/randomizerConfig';
import { pickWeightedKey, type Weights } from '../../utilities/randomUtils';
import type { RuleStateFamily } from './ruleCatalog';
import type { RandomSource } from './ruleRandomizerContract';

export type RuleStateCountBandId = 'short' | 'medium' | 'long';

const STATE_COUNT_BANDS = {
  short: [3, 8],
  medium: [9, 24],
  long: [25, 64],
} as const satisfies Record<RuleStateCountBandId, readonly [number, number]>;

// Focus rolls pass their focus's band weights; other picks use Random's. A
// minimum raises the band's floor (Worms' long worms need 6 or more).
export function createRandomRuleStateCount(
  stateFamily: RuleStateFamily,
  instrumentId: RandomizerInstrumentId,
  random: RandomSource = Math.random,
  bandWeights: Weights<RuleStateCountBandId> =
    RANDOMIZER_CONFIG[instrumentId].rule.stateCountBandWeights.random,
  minimumStateCount = 3,
) {
  if (stateFamily === 'binary') {
    return 2;
  }

  const band = pickWeightedKey(bandWeights, undefined, random);
  const [min, max] = STATE_COUNT_BANDS[band];
  return randomInteger(Math.min(Math.max(min, minimumStateCount), max), max, random);
}

function randomInteger(
  min: number,
  max: number,
  random: RandomSource,
) {
  const normalizedRandom = Math.max(
    0,
    Math.min(1 - Number.EPSILON, random()),
  );

  return Math.floor(normalizedRandom * (max - min + 1)) + min;
}
