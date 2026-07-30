import {
  createRandomVolumeRule,
  createStructuredVolumeRule,
  type VolumeRuleArchetypeSelection,
} from '../../simulation/volume/rules/volumeRuleRandomizer';
import {
  choose,
  pickWeighted,
} from '../../utilities/randomUtils';
import type {
  VolumeInstrumentState,
  VolumeNeighborhoodId,
} from '../volume/volumeTypes';
import type {
  VolumeInstrumentArchetypeSelection,
  VolumeRandomizerLocks,
} from './volumeRandomizerTypes';

const VOLUME_NEIGHBORHOODS = [
  'von-neumann-6',
  'moore-26',
] as const satisfies readonly VolumeNeighborhoodId[];

export function createRandomVolumeRulePatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
  ruleArchetype: VolumeRuleArchetypeSelection,
  instrumentArchetype: VolumeInstrumentArchetypeSelection = 'any',
): Partial<VolumeInstrumentState> {
  const neighborhoodId = locks.ruleNeighborhood
    ? state.neighborhoodId
    : pickVolumeNeighborhood(instrumentArchetype);
  const rule = instrumentArchetype === 'structured'
    ? createStructuredVolumeRule(neighborhoodId)
    : createRandomVolumeRule(neighborhoodId, ruleArchetype);

  return {
    birth: rule.birth,
    neighborhoodId,
    stateCount: rule.stateCount,
    survival: rule.survival,
  };
}

export function createRandomVolumeRuleForCurrentNeighborhoodPatch(
  state: VolumeInstrumentState,
  ruleArchetype: VolumeRuleArchetypeSelection,
): Partial<VolumeInstrumentState> {
  const rule = createRandomVolumeRule(
    state.neighborhoodId,
    ruleArchetype,
  );

  return {
    birth: rule.birth,
    stateCount: rule.stateCount,
    survival: rule.survival,
  };
}

function pickVolumeNeighborhood(
  instrumentArchetype: VolumeInstrumentArchetypeSelection,
) {
  if (instrumentArchetype === 'structured') {
    return choose(VOLUME_NEIGHBORHOODS);
  }

  return pickWeighted<VolumeNeighborhoodId>([
    { value: 'moore-26', weight: 0.68 },
    { value: 'von-neumann-6', weight: 0.32 },
  ]);
}
