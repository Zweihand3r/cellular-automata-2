import {
  getVolumeRuleResearchProfiles,
  type VolumeRulePreset,
  type VolumeRuleResearchProfileId,
} from '../../../constants/volumeRulePresets';
import { getVolumeMaxNeighborCount } from '../../../constants/volumeDefaults';
import type { RuleStateFamily } from '../../rules/ruleCatalog';
import {
  NATIVE_RULE_PROFILES,
  createRandomRuleForNeighborCount,
  type RuleGenerationProfileHint,
} from '../../rules/neighborhoodRuleRandomizer';
import {
  createRandomRuleStateCount,
} from '../../rules/ruleStateCountRandomizer';
import type {
  VolumeNeighborhoodId,
} from '../../../state/volume/volumeTypes';
import { choose } from '../../../utilities/randomUtils';
import {
  createResearchCalibratedVolumeRuleVariation,
} from './volumeRuleVariationGenerator';

const VOLUME_RULE_PROFILE_IDS = [
  ...NATIVE_RULE_PROFILES.map((option) => option.id),
  'crystal',
  'filament',
  'cloud',
] as const satisfies readonly VolumeRuleResearchProfileId[];

const STRUCTURED_VOLUME_PROFILES = [
  'balanced',
  'sparse-geometry',
  'crystal',
  'filament',
] as const satisfies readonly RuleGenerationProfileHint[];

export function createProceduralVolumeRule(
  neighborhoodId: VolumeNeighborhoodId,
  stateFamily: RuleStateFamily,
  structured = false,
) {
  const maxNeighborCount = getVolumeMaxNeighborCount(neighborhoodId);
  const profileId = structured
    ? choose(STRUCTURED_VOLUME_PROFILES)
    : choose(VOLUME_RULE_PROFILE_IDS);
  const rule = createRandomRuleForNeighborCount(
    maxNeighborCount,
    profileId,
  );

  return {
    birth: [...rule.birth],
    stateCount: createRandomRuleStateCount(stateFamily),
    survival: [...rule.survival],
  };
}

export function createVolumeRuleVariation(
  anchor: VolumeRulePreset,
) {
  const matchingProfiles = getVolumeRuleResearchProfiles(anchor.id);
  const profileId = choose(
    matchingProfiles.length > 0
      ? matchingProfiles
      : VOLUME_RULE_PROFILE_IDS,
  );

  return createResearchCalibratedVolumeRuleVariation(
    anchor,
    profileId,
    getVolumeMaxNeighborCount(anchor.neighborhoodId),
  );
}
