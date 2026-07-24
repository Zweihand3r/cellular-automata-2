import { MAX_LINEAGES } from '../../constants/lineages';
import { clampInteger } from '../../utilities/numberUtils';

export function normalizeSeedLineageIds(lineageIds: readonly number[]) {
  const safeLineageIds = Array.from(
    new Set(
      lineageIds.map((lineageId) =>
        clampInteger(lineageId, 0, MAX_LINEAGES - 1)),
    ),
  );

  return safeLineageIds.length > 0 ? safeLineageIds : [0];
}
