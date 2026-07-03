export function choose<T>(options: readonly T[]) {
  return options[randomInteger(0, options.length - 1)];
}

export function randomInteger(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
