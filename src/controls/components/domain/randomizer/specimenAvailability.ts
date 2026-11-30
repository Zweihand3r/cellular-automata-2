import { useSyncExternalStore } from 'react';
import {
  getPatternLoadVersion,
  subscribeToPatternLoads,
} from '../../../../simulation/patterns/patternCatalog';
import type { SpecimensUnavailableReason } from '../../../../state/randomizer/specimenRandomizer';

// Specimens counts only specimens whose payloads have loaded, so readers of
// its availability re-render when a load finishes (the instrument store does
// not change then).
export function usePatternLoadVersion() {
  return useSyncExternalStore(
    subscribeToPatternLoads,
    getPatternLoadVersion,
    getPatternLoadVersion,
  );
}

// Why a Specimens roll uses Random.
export function describeSpecimensUnavailable(
  reason: SpecimensUnavailableReason,
) {
  const cause = {
    regions: 'Specimens runs without regions',
    'rule-roll': "Specimens keeps each specimen's own rule",
    rule: 'No specimen runs on the locked rule',
    seed: "The Seed lock keeps a seed that isn't a specimen",
    grid: 'No specimen fits this grid',
  } satisfies Record<SpecimensUnavailableReason, string>;

  return `${cause[reason]}, so Randomize uses the Random focus.`;
}
