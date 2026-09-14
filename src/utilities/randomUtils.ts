export type WeightedOption<T> = {
  value: T;
  weight: number;
};

export type RandomSource = () => number;
export type Weights<Id extends string> = Readonly<Record<Id, number>>;

export function choose<T>(options: readonly T[]) {
  return options[randomInteger(0, options.length - 1)];
}

export function randomInteger(min: number, max: number) {
  return Math.floor(randomFloat(min, max + 1));
}

export function randomFloat(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

export function rollChance(probability: number) {
  return Math.random() < probability;
}

export function pickWeighted<T>(
  options: readonly WeightedOption<T>[],
  random: RandomSource = Math.random,
) {
  let totalWeight = 0;
  let maxWeight = 0;
  let lastPositive: WeightedOption<T> | undefined;

  for (const option of options) {
    if (!Number.isFinite(option.weight) || option.weight < 0) {
      throw new Error(`Invalid randomizer weight for ${String(option.value)}: ${option.weight}.`);
    }

    totalWeight += option.weight;
    maxWeight = Math.max(maxWeight, option.weight);
    if (option.weight > 0) lastPositive = option;
  }

  if (!lastPositive) {
    throw new Error('Cannot choose from a weighted collection with no positive eligible weight.');
  }

  // Rescale overflow and subnormal totals; ordinary cumulative boundaries stay intact.
  const scale = !Number.isFinite(totalWeight) || totalWeight < 2 ** -1022
    ? maxWeight
    : 1;
  if (scale !== 1) {
    totalWeight = options.reduce((total, option) => total + option.weight / scale, 0);
  }

  const sample = random();
  if (!Number.isFinite(sample)) {
    throw new Error(`Invalid random source value: ${sample}.`);
  }
  const roll = Math.max(0, Math.min(1, sample)) * totalWeight;
  let cursor = 0;

  for (const option of options) {
    if (option.weight === 0) continue;
    cursor += option.weight / scale;
    if (roll < cursor) {
      return option.value;
    }
  }

  return lastPositive.value;
}

export function pickWeightedKey<Id extends string>(
  weights: Weights<Id>,
  eligibleIds: readonly Id[] = Object.keys(weights) as Id[],
  random: RandomSource = Math.random,
) {
  return pickWeighted(
    eligibleIds.map((value) => ({ value, weight: weights[value] })),
    random,
  );
}
