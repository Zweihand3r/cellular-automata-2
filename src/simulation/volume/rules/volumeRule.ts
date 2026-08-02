import { clampInteger } from '../../../utilities/numberUtils';

export const MIN_VOLUME_STATE_COUNT = 2;
export const MAX_VOLUME_STATE_COUNT = 256;

export type VolumeRule = {
  birth: readonly number[];
  stateCount: number;
  survival: readonly number[];
};

export function normalizeVolumeStateCount(stateCount: number) {
  if (!Number.isFinite(stateCount)) {
    return MIN_VOLUME_STATE_COUNT;
  }

  return clampInteger(
    stateCount,
    MIN_VOLUME_STATE_COUNT,
    MAX_VOLUME_STATE_COUNT,
  );
}

export function getVolumeRefractoryStateCount(stateCount: number) {
  return Math.max(0, normalizeVolumeStateCount(stateCount) - 2);
}

export function matchesVolumeRule(
  leftRule: VolumeRule,
  rightRule: VolumeRule,
) {
  return leftRule.stateCount === rightRule.stateCount
    && matchesCounts(leftRule.birth, rightRule.birth)
    && matchesCounts(leftRule.survival, rightRule.survival);
}

function matchesCounts(
  leftCounts: readonly number[],
  rightCounts: readonly number[],
) {
  return leftCounts.length === rightCounts.length
    && leftCounts.every((count, index) => count === rightCounts[index]);
}
