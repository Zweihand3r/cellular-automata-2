import { lerp } from '../../../utilities/numberUtils';
import { randomFromSeed } from '../seedRandom';

// Value noise on the integer lattice, smoothstep-interpolated, from the seed
// value: 0 to 1, with features one unit across. Salt picks an independent
// field from the same seed value.
export function smoothSeedNoise(seedValue: string, x: number, y: number, salt = 0) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const tx = fade(x - x0);
  const ty = fade(y - y0);
  const top = lerp(
    randomFromSeed(seedValue, x0, y0, salt),
    randomFromSeed(seedValue, x0 + 1, y0, salt),
    tx,
  );
  const bottom = lerp(
    randomFromSeed(seedValue, x0, y0 + 1, salt),
    randomFromSeed(seedValue, x0 + 1, y0 + 1, salt),
    tx,
  );

  return lerp(top, bottom, ty);
}

// Three octaves of smooth noise (salts `salt` to `salt + 2`), each half the
// size and half the weight of the last: broad features with ragged edges.
// Stays in 0 to 1 but mostly near the middle.
export function fractalSeedNoise(seedValue: string, x: number, y: number, salt = 0) {
  return (
    smoothSeedNoise(seedValue, x, y, salt)
    + 0.5 * smoothSeedNoise(seedValue, x * 2, y * 2, salt + 1)
    + 0.25 * smoothSeedNoise(seedValue, x * 4, y * 4, salt + 2)
  ) / 1.75;
}

function fade(value: number) {
  return value * value * (3 - 2 * value);
}
