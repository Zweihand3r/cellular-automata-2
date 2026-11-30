import { useSyncExternalStore } from 'react';
import {
  getSpecimen,
  type SpecimenSelection,
} from '../../../../constants/specimens';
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

// Why a Specimens roll (any specimen, or the selected one) uses Random.
export function describeSpecimensUnavailable(
  reason: SpecimensUnavailableReason,
  selection: SpecimenSelection = 'any',
) {
  const name = selection === 'any' ? undefined : getSpecimen(selection).name;
  const cause = {
    regions: `${name ?? 'Specimens'} runs without regions`,
    'rule-roll': `${name ?? 'Specimens'} keeps each specimen's own rule`,
    rule: name
      ? `${name} doesn't run on the locked rule`
      : 'No specimen runs on the locked rule',
    seed: name
      ? `The Seed lock keeps a seed that isn't ${name}`
      : "The Seed lock keeps a seed that isn't a specimen",
    grid: name ? `${name} doesn't fit this grid` : 'No specimen fits this grid',
  } satisfies Record<SpecimensUnavailableReason, string>;

  return `${cause[reason]}, so Randomize uses the Random focus.`;
}
