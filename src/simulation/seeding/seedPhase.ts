import { clamp } from '../../utilities/numberUtils';

export function packSeedPhase(phase: number): [number, number] {
  const encoded = Math.round(clamp(phase, 0, 1) * 65535);
  const highByte = Math.floor(encoded / 256);
  const lowByte = encoded - highByte * 256;

  return [highByte, lowByte];
}
