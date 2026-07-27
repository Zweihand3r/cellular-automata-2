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

export function VolumeRandomizerVolumeSection() {
  const gridDimensions = useVolumeInstrumentStore(
    (state) => state.gridDimensions,
  );
  const wrapVolume = useVolumeInstrumentStore(
    (state) => state.wrapVolume,
  );
  const isLocked = useVolumeRandomizerStore(
    (state) => state.locks.volume,
  );
  const randomizeVolumeSection = useVolumeRandomizerStore(
    (state) => state.randomizeVolumeSection,
  );
  const toggleRandomizerLock = useVolumeRandomizerStore(
    (state) => state.toggleRandomizerLock,
  );

  return (
    <RandomizerSectionShell
      isLocked={isLocked}
      randomizeLabel="Randomize volume settings"
      sectionId="volume-randomizer-volume"
      title="Volume"
      onLockToggle={() => toggleRandomizerLock('volume')}
      onRandomize={randomizeVolumeSection}
    >
      <VolumeRandomizerFieldLock
        lockTarget="volumeResolution"
        title="Resolution"
        value={`${gridDimensions.width} cubed`}
      />
      <VolumeRandomizerFieldLock
        lockTarget="worldWrap"
        title="World Wrap"
        value={wrapVolume ? 'Wrapped' : 'Bounded'}
      />
    </RandomizerSectionShell>
  );
}
