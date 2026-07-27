import {
  VOLUME_NEIGHBORHOOD_OPTIONS,
} from '../../../constants/volumeDefaults';
import {
  useVolumeInstrumentStore,
} from '../../../state/useVolumeInstrumentStore';
import {
  useVolumeRandomizerStore,
} from '../../../state/useVolumeRandomizerStore';
import {
  RandomizerSectionShell,
} from '../../components/domain/randomizer/RandomizerSectionShell';
import {
  VolumeRandomizerFieldLock,
} from '../../volume/VolumeRandomizerFieldLock';
import {
  VolumeRuleRandomizerControls,
} from '../../volume/VolumeRuleRandomizerControls';

export function VolumeRandomizerRuleSection() {
  const neighborhoodId = useVolumeInstrumentStore(
    (state) => state.neighborhoodId,
  );
  const isLocked = useVolumeRandomizerStore(
    (state) => state.locks.rule,
  );
  const randomizeRuleForCurrentNeighborhood =
    useVolumeRandomizerStore(
      (state) => state.randomizeRuleForCurrentNeighborhood,
    );
  const toggleRandomizerLock = useVolumeRandomizerStore(
    (state) => state.toggleRandomizerLock,
  );
  const neighborhoodLabel = VOLUME_NEIGHBORHOOD_OPTIONS.find(
    (option) => option.value === neighborhoodId,
  )?.label ?? neighborhoodId;

  return (
    <RandomizerSectionShell
      isLocked={isLocked}
      randomizeLabel="Randomize rule"
      sectionId="volume-randomizer-rule"
      title="Rule"
      onLockToggle={() => toggleRandomizerLock('rule')}
      onRandomize={randomizeRuleForCurrentNeighborhood}
    >
      <VolumeRandomizerFieldLock
        lockTarget="ruleNeighborhood"
        title="Neighborhood"
        value={neighborhoodLabel}
      />
      <VolumeRuleRandomizerControls />
    </RandomizerSectionShell>
  );
}
