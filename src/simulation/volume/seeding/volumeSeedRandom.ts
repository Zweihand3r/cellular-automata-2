import { randomFromSeed } from '../../seeding/seedRandom';

export function randomFromVolumeSeed(
  seedValue: string,
  x: number,
  y: number,
  z: number,
  salt = 0,
) {
  const volumeSalt =
    Math.imul(z + 0x9e3779b9, 0x85ebca6b) ^
    Math.imul(salt + 0xc2b2ae35, 0x27d4eb2d);

  return randomFromSeed(seedValue, x, y, volumeSalt);
}
