import { RANDOMIZER_CONFIG } from '../../../constants/randomizerConfig';
import {
  getVolumeRuleResearchProfiles,
  type VolumeRulePreset,
} from '../../../constants/volumeRulePresets';
import { getVolumeMaxNeighborCount } from '../../../constants/volumeDefaults';
import type { RuleStateFamily } from '../../rules/ruleCatalog';
import {
  createRandomRuleForNeighborCount,
} from '../../rules/neighborhoodRuleRandomizer';
import {
  createRandomRuleStateCount,
} from '../../rules/ruleStateCountRandomizer';
import type {
  VolumeNeighborhoodId,
} from '../../../state/volume/volumeTypes';
import { pickWeightedKey } from '../../../utilities/randomUtils';
import {
  createResearchCalibratedVolumeRuleVariation,
} from './volumeRuleVariationGenerator';

export function createProceduralVolumeRule(
  neighborhoodId: VolumeNeighborhoodId,
  stateFamily: RuleStateFamily,
  structured = false,
) {
  const maxNeighborCount = getVolumeMaxNeighborCount(neighborhoodId);
  const profileId = pickWeightedKey(
    RANDOMIZER_CONFIG['3d'].rule.proceduralProfileWeights[
      structured ? 'structured' : 'random'
    ],
  );
  const rule = createRandomRuleForNeighborCount(
    maxNeighborCount,
    profileId,
  );

  return {
    birth: [...rule.birth],
    stateCount: createRandomRuleStateCount(stateFamily, '3d'),
    survival: [...rule.survival],
  };
}

export function createVolumeRuleVariation(
  anchor: VolumeRulePreset,
) {
  const matchingProfiles = getVolumeRuleResearchProfiles(anchor.id);
  const profileId = pickWeightedKey(
    RANDOMIZER_CONFIG['3d'].rule.variationProfileWeights,
    matchingProfiles.length > 0
      ? matchingProfiles
      : undefined,
  );

  return createResearchCalibratedVolumeRuleVariation(
    anchor,
    profileId,
    getVolumeMaxNeighborCount(anchor.neighborhoodId),
  );
}
