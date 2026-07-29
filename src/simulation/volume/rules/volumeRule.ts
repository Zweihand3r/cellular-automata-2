export function formatVolumeRule(
  birth: readonly number[],
  survival: readonly number[],
) {
  return `B${birth.join(',')}/S${survival.join(',')}`;
}

export function matchesVolumeRuleCounts(
  leftBirth: readonly number[],
  leftSurvival: readonly number[],
  rightBirth: readonly number[],
  rightSurvival: readonly number[],
) {
  return matchesCounts(leftBirth, rightBirth)
    && matchesCounts(leftSurvival, rightSurvival);
}

function matchesCounts(
  leftCounts: readonly number[],
  rightCounts: readonly number[],
) {
  return leftCounts.length === rightCounts.length
    && leftCounts.every((count, index) => count === rightCounts[index]);
}
