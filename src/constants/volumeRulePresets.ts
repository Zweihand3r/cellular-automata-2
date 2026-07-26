import type { VolumeNeighborhoodId } from '../state/volume/volumeTypes';
import { DEFAULT_VOLUME_RULES } from './volumeDefaults';

export type VolumeRulePreset = {
  id: string;
  name: string;
  neighborhoodId: VolumeNeighborhoodId;
  birth: readonly number[];
  survival: readonly number[];
};

export const VOLUME_RULE_PRESETS: readonly VolumeRulePreset[] = [
  createVolumeRulePreset(
    'moore-26-voxel-life',
    'Voxel Life',
    'moore-26',
    DEFAULT_VOLUME_RULES['moore-26'].birth,
    DEFAULT_VOLUME_RULES['moore-26'].survival,
  ),
  createVolumeRulePreset(
    'moore-26-branching',
    'Branching',
    'moore-26',
    [5],
    [4, 5, 6],
  ),
  createVolumeRulePreset(
    'moore-26-persistent',
    'Persistent',
    'moore-26',
    [6],
    [5, 6, 7, 8, 9],
  ),
  createVolumeRulePreset(
    'moore-26-dense-bloom',
    'Dense Bloom',
    'moore-26',
    [7],
    [6, 7, 8, 9, 10],
  ),
  createVolumeRulePreset(
    'von-neumann-6-face-life',
    'Face Life',
    'von-neumann-6',
    DEFAULT_VOLUME_RULES['von-neumann-6'].birth,
    DEFAULT_VOLUME_RULES['von-neumann-6'].survival,
  ),
  createVolumeRulePreset(
    'von-neumann-6-crystal-growth',
    'Crystal Growth',
    'von-neumann-6',
    [1],
    [1, 2],
  ),
  createVolumeRulePreset(
    'von-neumann-6-persistent',
    'Persistent',
    'von-neumann-6',
    [2],
    [2, 3, 4],
  ),
  createVolumeRulePreset(
    'von-neumann-6-pulse',
    'Pulse',
    'von-neumann-6',
    [2],
    [1],
  ),
];

export function getVolumeRulePresets(
  neighborhoodId: VolumeNeighborhoodId,
) {
  return VOLUME_RULE_PRESETS.filter(
    (preset) => preset.neighborhoodId === neighborhoodId,
  );
}

export function findMatchingVolumeRulePreset(
  neighborhoodId: VolumeNeighborhoodId,
  birth: readonly number[],
  survival: readonly number[],
) {
  return getVolumeRulePresets(neighborhoodId).find(
    (preset) =>
      matchesCounts(preset.birth, birth)
      && matchesCounts(preset.survival, survival),
  );
}

function createVolumeRulePreset(
  id: string,
  name: string,
  neighborhoodId: VolumeNeighborhoodId,
  birth: readonly number[],
  survival: readonly number[],
): VolumeRulePreset {
  return {
    id,
    name,
    neighborhoodId,
    birth,
    survival,
  };
}

function matchesCounts(
  leftCounts: readonly number[],
  rightCounts: readonly number[],
) {
  return leftCounts.length === rightCounts.length
    && leftCounts.every((count, index) => count === rightCounts[index]);
}
