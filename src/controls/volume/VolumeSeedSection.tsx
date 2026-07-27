import { RefreshCw, Sprout } from 'lucide-react';
import {
  SEED_AGE_STAMP_OPTIONS,
  type SeedAgeStampMode,
} from '../../constants/seedOptions';
import {
  getVolumeSeedPattern,
  isVolumeSeedStochastic,
  VOLUME_SEED_PATTERN_OPTIONS,
} from '../../simulation/volume/seeding/volumeSeedPatterns';
import type { VolumeSeedPatternId } from '../../simulation/volume/seeding/volumeSeedTypes';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import { Button } from '../components/ui/Button';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlSummary } from '../components/layout/ControlSummary';
import { SeedParameterControls } from '../components/domain/seeding/SeedParameterControls';
import { SeedValueControl } from '../components/domain/seeding/SeedValueControl';
import { Select } from '../components/ui/Select';
import { Switch } from '../components/ui/Switch';
import { VolumeControlLockLabel } from './VolumeControlLockLabel';
import { VolumeLockToggle } from './VolumeLockToggle';

export function VolumeSeedSection() {
  const gridDimensions = useVolumeInstrumentStore(
    (state) => state.gridDimensions,
  );
  const seedParameters = useVolumeInstrumentStore(
    (state) => state.seedParameters,
  );
  const seedAgeStampMode = useVolumeInstrumentStore(
    (state) => state.seedAgeStampMode,
  );
  const seedInverted = useVolumeInstrumentStore(
    (state) => state.seedInverted,
  );
  const seedPatternId = useVolumeInstrumentStore(
    (state) => state.seedPatternId,
  );
  const seedValue = useVolumeInstrumentStore((state) => state.seedValue);
  const applySeed = useVolumeInstrumentStore((state) => state.applySeed);
  const reseedVolume = useVolumeInstrumentStore(
    (state) => state.reseedVolume,
  );
  const selectSeedPattern = useVolumeInstrumentStore(
    (state) => state.selectSeedPattern,
  );
  const setSeedParameter = useVolumeInstrumentStore(
    (state) => state.setSeedParameter,
  );
  const setSeedAgeStampMode = useVolumeInstrumentStore(
    (state) => state.setSeedAgeStampMode,
  );
  const setSeedInverted = useVolumeInstrumentStore(
    (state) => state.setSeedInverted,
  );
  const setSeedValue = useVolumeInstrumentStore(
    (state) => state.setSeedValue,
  );
  const isRandomizerLocked = useVolumeRandomizerStore(
    (state) => state.locks.seed,
  );
  const randomizeSeedSection = useVolumeRandomizerStore(
    (state) => state.randomizeSeedSection,
  );
  const toggleRandomizerLock = useVolumeRandomizerStore(
    (state) => state.toggleRandomizerLock,
  );
  const seedPattern = getVolumeSeedPattern(seedPatternId);
  const isStochastic = isVolumeSeedStochastic(
    seedPatternId,
    seedAgeStampMode,
  );
  const handleSprout = isStochastic ? reseedVolume : applySeed;

  return (
    <CollapsibleSection
      buttons={[
        {
          icon: Sprout,
          label: isStochastic ? 'Reroll and apply volume seed' : 'Apply volume seed',
          onClick: handleSprout,
        },
      ]}
      lock={{
        isLocked: isRandomizerLocked,
        label: 'volume seed randomizer',
        onToggle: () => toggleRandomizerLock('seed'),
      }}
      randomize={{
        label: 'Randomize volume seed',
        onClick: randomizeSeedSection,
      }}
      sectionId="volume-seed"
      title="Seed"
    >
      <ControlFieldRow
        label={(
          <VolumeControlLockLabel
            label="Mode"
            target="seedMode"
          />
        )}
      >
        <Select
          ariaLabel="Volume seed mode"
          options={VOLUME_SEED_PATTERN_OPTIONS}
          value={seedPatternId}
          onChange={(value) => (
            selectSeedPattern(value as VolumeSeedPatternId)
          )}
        />
      </ControlFieldRow>

      <ControlSummary
        detail={`${seedPattern.description} Changes wait for Apply.`}
        title={seedPattern.name}
      />

      {isStochastic && (
        <SeedValueControl
          actionIcon={<RefreshCw size={15} strokeWidth={2.25} />}
          actionLabel="Reroll volume seed value"
          value={seedValue}
          onChange={setSeedValue}
          onReroll={reseedVolume}
        />
      )}

      <SeedParameterControls
        controls={seedPattern.getParameters(gridDimensions)}
        parameters={seedParameters}
        onParameterChange={setSeedParameter}
      />

      <Switch
        checked={seedInverted}
        label="Invert seed"
        lockControl={<VolumeLockToggle target="seedInverted" />}
        onChange={setSeedInverted}
      />

      <ControlFieldRow
        label={(
          <VolumeControlLockLabel
            label="Age stamp"
            target="seedAgeStamp"
          />
        )}
      >
        <Select
          ariaLabel="Volume seed age stamp"
          options={SEED_AGE_STAMP_OPTIONS}
          value={seedAgeStampMode}
          onChange={(value) => (
            setSeedAgeStampMode(value as SeedAgeStampMode)
          )}
        />
      </ControlFieldRow>

      <div className="volume-action-row is-two-column">
        <Button
          icon={<Sprout size={15} strokeWidth={2.25} />}
          variant="primary"
          onClick={applySeed}
        >
          Apply
        </Button>
        <Button
          icon={<RefreshCw size={15} strokeWidth={2.25} />}
          onClick={handleSprout}
        >
          {isStochastic ? 'Reseed' : 'Reapply'}
        </Button>
      </div>
    </CollapsibleSection>
  );
}
