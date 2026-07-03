export type WeightedOption<T> = {
  value: T;
  weight: number;
};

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

export function pickWeighted<T>(options: readonly WeightedOption<T>[]) {
  const roll = Math.random();
  let cursor = 0;

  for (const option of options) {
    cursor += option.weight;

    if (roll <= cursor) {
      return option.value;
    }
  }

  return options[options.length - 1]?.value as T;
}
