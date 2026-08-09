import type { RuleStateFamily } from './ruleCatalog';
import type { RandomSource } from './ruleRandomizerContract';

export function createRandomRuleStateCount(
  stateFamily: RuleStateFamily,
  random: RandomSource = Math.random,
) {
  if (stateFamily === 'binary') {
    return 2;
  }

  const roll = random();

  if (roll < 0.68) {
    return randomInteger(3, 8, random);
  }

  if (roll < 0.92) {
    return randomInteger(9, 24, random);
  }

  return randomInteger(25, 64, random);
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
