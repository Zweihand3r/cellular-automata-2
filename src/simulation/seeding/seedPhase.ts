import { packAgePhase } from '../cellPhase';

export function packSeedPhase(phase: number): [number, number] {
  return packAgePhase(phase);
}
