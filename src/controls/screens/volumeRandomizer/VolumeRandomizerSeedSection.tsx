import {
  SEED_AGE_STAMP_OPTIONS,
} from '../../../constants/seedOptions';
import {
  getVolumeSeedPattern,
} from '../../../simulation/volume/seeding/volumeSeedPatterns';
import {
  volumeSeedRegionDimensions,
  volumeSeedRegionIsFull,
} from '../../../simulation/seeding/seedRegion';
import {
  useVolumeInstrumentStore,
} from '../../../state/useVolumeInstrumentStore';
import {
  useVolumeRandomizerStore,
} from '../../../state/useVolumeRandomizerStore';
import { useVolumeSectionRollLabel } from '../../volume/useVolumeSectionRollLabel';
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
  const seedPatternId = useVolumeInstrumentStore(
    (state) => state.seedPatternId,
  );
  const seedParameters = useVolumeInstrumentStore(
    (state) => state.seedParameters,
  );
  const seedRegion = useVolumeInstrumentStore(
    (state) => state.seedRegion,
  );
  const gridDimensions = useVolumeInstrumentStore(
    (state) => state.gridDimensions,
  );
  const isLocked = useVolumeRandomizerStore(
    (state) => state.locks.seed,
  );
  const randomizeSeedSectionInFocus = useVolumeRandomizerStore(
    (state) => state.randomizeSeedSectionInFocus,
  );
  const randomizeLabel = useVolumeSectionRollLabel('Randomize seed', true);
  const toggleRandomizerLock = useVolumeRandomizerStore(
    (state) => state.toggleRandomizerLock,
  );
  const ageStampLabel = SEED_AGE_STAMP_OPTIONS.find(
    (option) => option.value === seedAgeStampMode,
  )?.label ?? seedAgeStampMode;
  const pattern = getVolumeSeedPattern(seedPatternId);
  const variantControl = pattern
    .getParameters(volumeSeedRegionDimensions(seedRegion, gridDimensions))
    .find(
      (parameter) => parameter.id === pattern.variantParameterId,
    );
  const hasVariant = variantControl?.type === 'select';
  const variantValue = hasVariant
    ? variantControl.options.find(
        (option) => (
          option.value === seedParameters[variantControl.id]
        ),
      )?.label ?? String(
        seedParameters[variantControl.id] ??
        variantControl.defaultValue,
      )
    : 'N/A';

  return (
    <RandomizerSectionShell
      isLocked={isLocked}
      randomizeLabel={randomizeLabel}
      sectionId="volume-randomizer-seed"
      title="Seed"
      onLockToggle={() => toggleRandomizerLock('seed')}
      onRandomize={randomizeSeedSectionInFocus}
    >
      <VolumeRandomizerFieldLock
        lockTarget="seedMode"
        title="Mode"
        value={pattern.name}
      />
      <VolumeRandomizerFieldLock
        lockTarget="seedRegion"
        title="Area"
        value={volumeSeedRegionIsFull(seedRegion, gridDimensions)
          ? 'Full grid'
          : `${seedRegion.width} × ${seedRegion.height} × ${seedRegion.depth}`}
        detail={
          seedRegion.xOffset !== 0
          || seedRegion.yOffset !== 0
          || seedRegion.zOffset !== 0
            ? `Offset ${seedRegion.xOffset}, ${seedRegion.yOffset}, ${seedRegion.zOffset}`
            : undefined
        }
      />
      <VolumeRandomizerFieldLock
        // Locking Variant locks Mode at once, even without a variant to keep.
        detail={`${hasVariant
          ? variantControl.label
          : 'No variants'} · Locks Mode too`}
        lockTarget="seedVariant"
        title="Variant"
        value={variantValue}
      />
      <VolumeRandomizerFieldLock
        lockTarget="seedAgeStamp"
        title="Age Stamp"
        value={ageStampLabel}
      />
      <VolumeSeedLockBehaviorControl />
    </RandomizerSectionShell>
  );
}
