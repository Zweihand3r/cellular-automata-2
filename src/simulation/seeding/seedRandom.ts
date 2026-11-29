export function createSeedValue() {
  return Math.random().toString(36).slice(2, 10);
}

// A seed draws every cell from the same seed value, so the last hash is kept.
let lastHashedSeedValue = '';
let lastSeedHash = hashString('');

export function randomFromSeed(seedValue: string, x: number, y: number, salt = 0) {
  if (seedValue !== lastHashedSeedValue) {
    lastHashedSeedValue = seedValue;
    lastSeedHash = hashString(seedValue);
  }

  let value = lastSeedHash;
  value ^= Math.imul(x + 0x9e3779b9, 0x85ebca6b);
  value ^= Math.imul(y + 0xc2b2ae35, 0x27d4eb2d);
  value ^= Math.imul(salt + 0x165667b1, 0x9e3779b1);
  value = Math.imul(value ^ (value >>> 16), 0x85ebca6b);
  value = Math.imul(value ^ (value >>> 13), 0xc2b2ae35);

  return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
}

function hashString(value: string) {
  let hash = 2166136261;

  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
}
