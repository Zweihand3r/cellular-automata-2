import {
  NATIVE_RULE_ARCHETYPES,
  type NativeRuleArchetypeId,
  type RuleRandomizerArchetypeHint,
  type VolumeRuleArchetypeId,
} from '../../rules/neighborhoodRuleRandomizer';
import type {
  VolumeNeighborhoodId,
} from '../../../state/volume/volumeTypes';
import { getVolumeMaxNeighborCount } from '../../../constants/volumeDefaults';
import { choose } from '../../../utilities/randomUtils';
import {
  createResearchCalibratedVolumeRule,
} from './volumeRuleArchetypeGenerator';

export type VolumeRuleArchetypeSelection =
  | 'any'
  | NativeRuleArchetypeId
  | VolumeRuleArchetypeId;

export const VOLUME_RULE_ARCHETYPES = [
  ...NATIVE_RULE_ARCHETYPES,
  { id: 'crystal', label: 'Crystal' },
  { id: 'filament', label: 'Filament' },
  { id: 'cloud', label: 'Cloud' },
] as const;

const STRUCTURED_VOLUME_ARCHETYPES = [
  'balanced',
  'sparse-geometry',
  'crystal',
  'filament',
] as const satisfies readonly RuleRandomizerArchetypeHint[];

export function createRandomVolumeRule(
  neighborhoodId: VolumeNeighborhoodId,
  archetype: VolumeRuleArchetypeSelection = 'any',
) {
  const resolvedArchetype = archetype === 'any'
    ? choose(VOLUME_RULE_ARCHETYPES).id
    : archetype;
  const rule = createResearchCalibratedVolumeRule(
    neighborhoodId,
    resolvedArchetype,
    getVolumeMaxNeighborCount(neighborhoodId),
  );

  return {
    birth: [...rule.birth],
    stateCount: rule.stateCount,
    survival: [...rule.survival],
  };
}

export function createStructuredVolumeRule(
  neighborhoodId: VolumeNeighborhoodId,
) {
  return createRandomVolumeRule(
    neighborhoodId,
    choose(STRUCTURED_VOLUME_ARCHETYPES),
  );
}
