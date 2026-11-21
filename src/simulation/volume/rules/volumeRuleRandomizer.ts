import { RANDOMIZER_CONFIG } from '../../../constants/randomizerConfig';
import {
  getVolumeRuleResearchProfiles,
  type VolumeProceduralRuleProfileId,
  type VolumeRulePreset,
} from '../../../constants/volumeRulePresets';
import { getVolumeMaxNeighborCount } from '../../../constants/volumeDefaults';
import type { RuleStateFamily } from '../../rules/ruleCatalog';
import {
  createRandomRuleForNeighborCount,
} from '../../rules/neighborhoodRuleRandomizer';
import {
  createRandomRuleStateCount,
  type RuleStateCountBandId,
} from '../../rules/ruleStateCountRandomizer';
import type {
  VolumeNeighborhoodId,
} from '../../../state/volume/volumeTypes';
import { pickWeightedKey, type Weights } from '../../../utilities/randomUtils';
import {
  createResearchCalibratedVolumeRuleVariation,
} from './volumeRuleVariationGenerator';

export function createProceduralVolumeRule(
  neighborhoodId: VolumeNeighborhoodId,
  stateFamily: RuleStateFamily,
  profileWeights: Weights<VolumeProceduralRuleProfileId>,
  stateCountBandWeights: Weights<RuleStateCountBandId>,
) {
  const maxNeighborCount = getVolumeMaxNeighborCount(neighborhoodId);
  const profileId = pickWeightedKey(profileWeights);
  const rule = createRandomRuleForNeighborCount(
    maxNeighborCount,
    profileId,
  );

  return {
    birth: [...rule.birth],
    stateCount: createRandomRuleStateCount(
      stateFamily,
      '3d',
      Math.random,
      stateCountBandWeights,
    ),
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
