import { resolveKnownVolumeRollFocus } from '../../state/volumeRandomizer/volumeFocusSupport';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import { VOLUME_RANDOMIZER_FOCUS_OPTIONS } from '../components/domain/randomizer/randomizerControlOptions';
import { formatSectionRollLabel } from '../components/domain/randomizer/sectionRollLabel';

// Label for a Volume Randomizer screen section button, naming the focus its
// focus-following roll will use.
export function useVolumeSectionRollLabel(action: string, keepsNeighborhood: boolean) {
  const selection = useVolumeRandomizerStore((state) => state.strategies.instrument);
  const lastUsedFocus = useVolumeRandomizerStore((state) => state.lastUsedFocus);
  const neighborhoodId = useVolumeInstrumentStore((state) => state.neighborhoodId);
  const gridDimensions = useVolumeInstrumentStore((state) => state.gridDimensions);
  const worldShape = useVolumeInstrumentStore((state) => state.worldShape);
  const wrapVolume = useVolumeInstrumentStore((state) => state.wrapVolume);

  return formatSectionRollLabel(
    action,
    resolveKnownVolumeRollFocus(
      selection,
      lastUsedFocus,
      neighborhoodId,
      keepsNeighborhood,
      { gridDimensions, worldShape, wrapVolume },
    ),
    VOLUME_RANDOMIZER_FOCUS_OPTIONS,
  );
}
