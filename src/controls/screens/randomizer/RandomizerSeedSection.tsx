import { SEED_AGE_STAMP_OPTIONS } from '../../../constants/seedOptions';
import { getPatternDefinition } from '../../../simulation/patterns/patternCatalog';
import { getSeedPattern } from '../../../simulation/seeding/seedPatterns';
import {
  createSeedRegionGridMetrics,
  seedRegionIsFull,
} from '../../../simulation/seeding/seedRegion';
import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { useRandomizerStore } from '../../../state/useRandomizerStore';
import { SeedLockBehaviorControl } from '../../components/domain/randomizer/SeedLockBehaviorControl';
import { SpecimenRandomizerControls } from '../../sections/SpecimenRandomizerControls';
import { RandomizerFieldLock } from './RandomizerFieldLock';
import { RandomizerSectionShell } from '../../components/domain/randomizer/RandomizerSectionShell';
import { useSectionRollLabel } from '../../components/domain/randomizer/useSectionRollLabel';

export function RandomizerSeedSection() {
  const fixedSeedPattern = useInstrumentStore((state) => state.fixedSeedPattern);
  const gridMetrics = useInstrumentStore((state) => state.gridMetrics);
  const seedAgeStampMode = useInstrumentStore((state) => state.seedAgeStampMode);
  const seedParameters = useInstrumentStore((state) => state.seedParameters);
  const seedModeId = useInstrumentStore((state) => state.seedModeId);
  const seedPatternId = useInstrumentStore((state) => state.seedPatternId);
  const seedRegion = useInstrumentStore((state) => state.seedRegion);
  const isLocked = useRandomizerStore((state) => state.locks.seed);
  const randomizeSeedSectionInFocus = useRandomizerStore(
    (state) => state.randomizeSeedSectionInFocus,
  );
  const randomizeLabel = useSectionRollLabel('Randomize seed', true, 'seed');
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);
  const pattern = getSeedPattern(seedPatternId);
  const isImageMode = seedModeId === 'image';
  const isFixedMode = seedModeId === 'fixed';
  // Locks stay clickable when the current seed ignores a field; this says why.
  const retainedSeedNote = isImageMode
    ? 'Not used by Image seeds'
    : isFixedMode
      ? 'Not used by Fixed seeds'
      : undefined;
  const fixedPatternName = isFixedMode
    ? getPatternDefinition(fixedSeedPattern.patternId).name
    : undefined;
  const variantControl = isImageMode || isFixedMode
    ? undefined
    : pattern
    .getParameters(createSeedRegionGridMetrics(seedRegion, gridMetrics))
    .find((parameter) => parameter.id === pattern.variantParameterId);
  const hasVariant = variantControl?.type === 'select';
  const variantValue = hasVariant
    ? variantControl.options.find(
        (option) => option.value === seedParameters[variantControl.id],
      )?.label ?? String(seedParameters[variantControl.id] ?? variantControl.defaultValue)
    : 'N/A';
  // Locking Variant locks Mode at once (see lockPolicy), even when there is
  // no variant to keep, so the note always says so.
  const variantNote = `${hasVariant
    ? variantControl.label
    : retainedSeedNote ?? 'No variants'} · Locks Mode too`;
  const ageStampLabel = SEED_AGE_STAMP_OPTIONS.find(
    (option) => option.value === seedAgeStampMode,
  )?.label ?? seedAgeStampMode;

  return (
    <RandomizerSectionShell
      isLocked={isLocked}
      randomizeLabel={randomizeLabel}
      sectionId="randomizer-seed"
      title="Seed"
      onLockToggle={() => toggleRandomizerLock('seed')}
      onRandomize={randomizeSeedSectionInFocus}
    >
      <RandomizerFieldLock
        detail={fixedPatternName}
        lockTarget="seedMode"
        title="Mode"
        value={isImageMode ? 'Image' : isFixedMode ? 'Fixed' : pattern.name}
      />
      <RandomizerFieldLock
        lockTarget="seedRegion"
        title="Area"
        value={retainedSeedNote
          ? 'N/A'
          : seedRegionIsFull(seedRegion, gridMetrics)
            ? 'Full grid'
            : `${seedRegion.width} × ${seedRegion.height}`}
        detail={retainedSeedNote ?? (
          seedRegion.xOffset !== 0 || seedRegion.yOffset !== 0
            ? `Offset ${seedRegion.xOffset}, ${seedRegion.yOffset}`
            : undefined
        )}
      />
      <RandomizerFieldLock
        detail={variantNote}
        lockTarget="seedVariant"
        title="Variant"
        value={variantValue}
      />
      <RandomizerFieldLock
        detail={isImageMode ? retainedSeedNote : undefined}
        lockTarget="seedAgeStamp"
        title="Age stamp"
        value={isImageMode ? 'N/A' : ageStampLabel}
      />
      <SeedLockBehaviorControl />
      <SpecimenRandomizerControls />
    </RandomizerSectionShell>
  );
}
