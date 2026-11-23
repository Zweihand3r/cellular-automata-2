import { RANDOMIZER_CONFIG } from '../../constants/randomizerConfig';
import type { VolumeRandomizerFocusSelection } from '../randomizer/randomizerStrategyTypes';
import type {
  VolumeInstrumentState,
  VolumeNeighborhoodId,
} from '../volume/volumeTypes';
import type {
  VolumeRandomizerFocus,
  VolumeRandomizerLocks,
} from './volumeRandomizerTypes';

// A Volume focus supports the neighbourhoods its config gives weight: Random,
// the Forms, Bursts, and Fractals both, Crystal Von Neumann 6 only. Free neighbourhood rolls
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

// The world a roll runs in. No roll changes it, so a focus that needs a
// particular one is checked whether or not the roll keeps the neighbourhood.
export type VolumeFocusWorld = Pick<
  VolumeInstrumentState,
  'gridDimensions' | 'worldShape' | 'wrapVolume'
>;

// Fractals' parity rules return to their seed only in a cube world without
// wrap at these sizes (both rules, both neighbourhoods, and every seed
// surveyed): a power of two or one more. Elsewhere the fronts fill the
// volume once they reach its walls, and Replicator dies out at 63 and 127.
export const VOLUME_FRACTALS_LOOP_SIZES: readonly number[] = [32, 33, 64, 65, 128];

export function isVolumeFocusSupportedInWorld(
  focus: VolumeRandomizerFocus,
  world: VolumeFocusWorld,
) {
  if (focus !== 'fractals') {
    return true;
  }

  const { depth, height, width } = world.gridDimensions;

  return world.worldShape === 'cube'
    && !world.wrapVolume
    && width === height
    && width === depth
    && VOLUME_FRACTALS_LOOP_SIZES.includes(width);
}

// Supported where a roll runs: always in its world, and in its
// neighbourhood when the roll keeps it.
export function isVolumeFocusSupported(
  focus: VolumeRandomizerFocus,
  neighborhoodId: VolumeNeighborhoodId,
  keepsNeighborhood: boolean,
  world: VolumeFocusWorld,
) {
  return isVolumeFocusSupportedInWorld(focus, world)
    && (!keepsNeighborhood
      || isVolumeFocusSupportedInNeighborhood(focus, neighborhoodId));
}

export function resolveVolumeRollFocus(
  focus: VolumeRandomizerFocus,
  neighborhoodId: VolumeNeighborhoodId,
  keepsNeighborhood: boolean,
  world: VolumeFocusWorld,
): VolumeRandomizerFocus {
  return isVolumeFocusSupported(focus, neighborhoodId, keepsNeighborhood, world)
    ? focus
    : 'random';
}

// The focus a roll uses without picking one, as resolveKnownRollFocus in 2D:
// null means Any picks one.
export function resolveKnownVolumeRollFocus(
  selection: VolumeRandomizerFocusSelection,
  lastUsedFocus: VolumeRandomizerFocus | null,
  neighborhoodId: VolumeNeighborhoodId,
  keepsNeighborhood: boolean,
  world: VolumeFocusWorld,
): VolumeRandomizerFocus | null {
  if (selection !== 'any') {
    return resolveVolumeRollFocus(
      selection,
      neighborhoodId,
      keepsNeighborhood,
      world,
    );
  }

  return lastUsedFocus !== null
    && isVolumeFocusSupported(
      lastUsedFocus,
      neighborhoodId,
      keepsNeighborhood,
      world,
    )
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
