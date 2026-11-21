import { RANDOMIZER_CONFIG } from '../../constants/randomizerConfig';
import type { VolumeRandomizerFocusSelection } from '../randomizer/randomizerStrategyTypes';
import type { VolumeNeighborhoodId } from '../volume/volumeTypes';
import type {
  VolumeRandomizerFocus,
  VolumeRandomizerLocks,
} from './volumeRandomizerTypes';

// A Volume focus supports the neighbourhoods its config gives weight: Random
// and the Forms both, Crystal Von Neumann 6 only. Free neighbourhood rolls
// only land on supported ones, and a roll that keeps an unsupported one uses
// Random for every section it rolls, as in 2D.
export function isVolumeFocusSupportedInNeighborhood(
  focus: VolumeRandomizerFocus,
  neighborhoodId: VolumeNeighborhoodId,
) {
  return RANDOMIZER_CONFIG['3d'].rule.neighborhoodWeights[focus][neighborhoodId] > 0;
}

export function getVolumeFocusSupportedNeighborhoodIds(
  focus: VolumeRandomizerFocus,
): VolumeNeighborhoodId[] {
  const weights = RANDOMIZER_CONFIG['3d'].rule.neighborhoodWeights[focus];

  return (Object.keys(weights) as VolumeNeighborhoodId[]).filter(
    (neighborhoodId) => weights[neighborhoodId] > 0,
  );
}

export function resolveVolumeRollFocus(
  focus: VolumeRandomizerFocus,
  neighborhoodId: VolumeNeighborhoodId,
  keepsNeighborhood: boolean,
): VolumeRandomizerFocus {
  return keepsNeighborhood
    && !isVolumeFocusSupportedInNeighborhood(focus, neighborhoodId)
    ? 'random'
    : focus;
}

// The focus a roll uses without picking one, as resolveKnownRollFocus in 2D:
// null means Any picks one.
export function resolveKnownVolumeRollFocus(
  selection: VolumeRandomizerFocusSelection,
  lastUsedFocus: VolumeRandomizerFocus | null,
  neighborhoodId: VolumeNeighborhoodId,
  keepsNeighborhood: boolean,
): VolumeRandomizerFocus | null {
  if (selection !== 'any') {
    return resolveVolumeRollFocus(selection, neighborhoodId, keepsNeighborhood);
  }

  return lastUsedFocus !== null
    && (!keepsNeighborhood
      || isVolumeFocusSupportedInNeighborhood(lastUsedFocus, neighborhoodId))
    ? lastUsedFocus
    : null;
}

// Global rolls keep the neighbourhood when Rule or Neighborhood is locked.
// Seed and Visual section rolls always keep it; Rule section rolls keep it
// when Neighborhood is locked.
export function volumeGlobalRollKeepsNeighborhood(
  locks: VolumeRandomizerLocks,
) {
  return locks.rule || locks.ruleNeighborhood;
}
