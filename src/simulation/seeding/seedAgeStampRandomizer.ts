import type { AgeStampRampRollConfig } from '../../constants/randomizerConfig';
import {
  DEFAULT_SEED_AGE_STAMP_RAMP,
  type SeedAgeStampMode,
  type SeedAgeStampRamp,
} from '../../constants/seedOptions';
import {
  pickWeighted,
  randomInteger,
  rollChance,
} from '../../utilities/randomUtils';
import { seedAgeStampUsesRampShape } from './seedAgeStamp';

// Rolls a ramp for a stamp under the Age loop setting it will be seen with.
// None keeps the plain ramp; Noise takes only Range; unrepeated modes (a
// focus's single sweeps) keep one repeat.
export function rollSeedAgeStampRamp(
  mode: SeedAgeStampMode,
  ageLoop: boolean,
  config: AgeStampRampRollConfig,
  unrepeatedModes: readonly SeedAgeStampMode[] = [],
): SeedAgeStampRamp {
  if (mode === 'none') {
    return DEFAULT_SEED_AGE_STAMP_RAMP;
  }

  const roll = ageLoop ? config.looped : config.unlooped;
  const range = rollChance(roll.partialRangeChance)
    ? randomInteger(...roll.partialRange)
    : DEFAULT_SEED_AGE_STAMP_RAMP.range;

  if (!seedAgeStampUsesRampShape(mode)) {
    return { ...DEFAULT_SEED_AGE_STAMP_RAMP, range };
  }

  const repeatBand = pickWeighted(roll.repeatBands.map((band) => ({
    value: band.repeats,
    weight: band.weight,
  })));

  return {
    range,
    repeats: unrepeatedModes.includes(mode) ? 1 : randomInteger(...repeatBand),
    reverse: rollChance(roll.reverseChance),
  };
}
