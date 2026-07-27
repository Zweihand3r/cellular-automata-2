import {
  SEED_AGE_STAMP_OPTIONS,
} from '../../../constants/seedOptions';
import {
  getVolumeSeedPattern,
} from '../../../simulation/volume/seeding/volumeSeedPatterns';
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
  VolumeSeedLockBehaviorControl,
} from '../../volume/VolumeSeedLockBehaviorControl';

export function VolumeRandomizerSeedSection() {
  const seedAgeStampMode = useVolumeInstrumentStore(
    (state) => state.seedAgeStampMode,
  );
  const seedInverted = useVolumeInstrumentStore(
    (state) => state.seedInverted,
  );
  const seedPatternId = useVolumeInstrumentStore(
    (state) => state.seedPatternId,
  );
  const isLocked = useVolumeRandomizerStore(
    (state) => state.locks.seed,
  );
  const randomizeSeedSection = useVolumeRandomizerStore(
    (state) => state.randomizeSeedSection,
  );
  const toggleRandomizerLock = useVolumeRandomizerStore(
    (state) => state.toggleRandomizerLock,
  );
  const ageStampLabel = SEED_AGE_STAMP_OPTIONS.find(
    (option) => option.value === seedAgeStampMode,
  )?.label ?? seedAgeStampMode;

  return (
    <RandomizerSectionShell
      isLocked={isLocked}
      randomizeLabel="Randomize volume seed"
      sectionId="volume-randomizer-seed"
      title="Seed"
      onLockToggle={() => toggleRandomizerLock('seed')}
      onRandomize={randomizeSeedSection}
    >
      <VolumeRandomizerFieldLock
        lockTarget="seedMode"
        title="Mode"
        value={getVolumeSeedPattern(seedPatternId).name}
      />
      <VolumeRandomizerFieldLock
        lockTarget="seedAgeStamp"
        title="Age Stamp"
        value={ageStampLabel}
      />
      <VolumeRandomizerFieldLock
        lockTarget="seedInverted"
        title="Inversion"
        value={seedInverted ? 'Inverted' : 'Normal'}
      />
      <VolumeSeedLockBehaviorControl />
    </RandomizerSectionShell>
  );
}
