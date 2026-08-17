import { Grid2x2Check, Sprout } from 'lucide-react';
import {
  SEED_AGE_STAMP_OPTIONS,
  type SeedAgeStampMode,
} from '../../constants/seedOptions';
import {
  getVolumeSeedPattern,
  isVolumeSeedStochastic,
  VOLUME_SEED_PATTERN_OPTIONS,
} from '../../simulation/volume/seeding/volumeSeedPatterns';
import {
  VOLUME_SEED_PRESETS,
} from '../../simulation/volume/seeding/volumeSeedPresets';
import type { VolumeSeedPatternId } from '../../simulation/volume/seeding/volumeSeedTypes';
import type { VolumeSeedRegion } from '../../simulation/seeding/seedTypes';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import { Button } from '../components/ui/Button';
import {
  ButtonGroup,
  ButtonGroupButton,
} from '../components/ui/ButtonGroup';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { SeedRegionShortcutControls } from '../components/domain/seeding/SeedRegionShortcutControls';
import { SeedPresetMenu } from '../components/domain/seeding/SeedPresetMenu';
import { ToolbarSeedPresetMenu } from '../components/domain/seeding/ToolbarSeedPresetMenu';
import { Select } from '../components/ui/select/Select';
import { Switch } from '../components/ui/Switch';
import { ToolbarSelect } from '../components/ui/select/ToolbarSelect';
import { VolumeControlLockLabel } from './VolumeControlLockLabel';
import { VolumeSeedParameterControls } from './VolumeSeedParameterControls';
import { VolumeSeedRegionControls } from './VolumeSeedRegionControls';
import '../components/domain/seeding/SeedSectionLayout.css';

const VOLUME_SEED_PATTERN_SHORT_OPTIONS = VOLUME_SEED_PATTERN_OPTIONS.map(
  (option) => ({
    ...option,
    label: option.value === 'plane-bands' ? 'Planes' : option.label,
  }),
);

export function VolumeSeedSection({
  onSeedDesignerOpen,
}: {
  onSeedDesignerOpen: () => void;
}) {
  const gridDimensions = useVolumeInstrumentStore(
    (state) => state.gridDimensions,
  );
  const seedParameters = useVolumeInstrumentStore(
    (state) => state.seedParameters,
  );
  const seedRegion = useVolumeInstrumentStore(
    (state) => state.seedRegion,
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
  const applySeed = useVolumeInstrumentStore((state) => state.applySeed);
  const reseedVolume = useVolumeInstrumentStore(
    (state) => state.reseedVolume,
  );
  const selectSeedPattern = useVolumeInstrumentStore(
    (state) => state.selectSeedPattern,
  );
  const selectSeedPreset = useVolumeInstrumentStore(
    (state) => state.selectSeedPreset,
  );
  const setSeedAgeStampMode = useVolumeInstrumentStore(
    (state) => state.setSeedAgeStampMode,
  );
  const setSeedInverted = useVolumeInstrumentStore(
    (state) => state.setSeedInverted,
  );
  const setSeedRegion = useVolumeInstrumentStore(
    (state) => state.setSeedRegion,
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
  const isStochastic = isVolumeSeedStochastic(
    seedPatternId,
    seedAgeStampMode,
  );
  const pattern = getVolumeSeedPattern(seedPatternId);
  const modePresets = VOLUME_SEED_PRESETS.filter(
    (preset) => preset.patternId === seedPatternId,
  );
  const showsReroll = isStochastic;

  return (
    <CollapsibleSection
      controls={[
        {
          id: 'volume-seed-mode',
          visibility: 'collapsed',
          content: (
            <ToolbarSelect
              ariaLabel="Volume seed mode"
              maxWidth={60}
              options={VOLUME_SEED_PATTERN_SHORT_OPTIONS}
              value={seedPatternId}
              onChange={(value) => {
                selectSeedPattern(value as VolumeSeedPatternId);
                applySeed();
              }}
            />
          ),
        },
        {
          id: 'volume-seed-presets',
          hidden: modePresets.length === 0,
          visibility: 'collapsed',
          content: (
            <ToolbarSeedPresetMenu
              areaControls={(
                <SeedRegionShortcutControls
                  dimensions={gridDimensions}
                  region={seedRegion}
                  onChange={(nextRegion) => (
                    setSeedRegion(nextRegion as VolumeSeedRegion)
                  )}
                />
              )}
              ariaLabel={`${pattern.name} 3D seed presets`}
              presets={modePresets}
              onSelect={selectSeedPreset}
            />
          ),
        },
        {
          id: 'volume-seed-sprout',
          icon: Sprout,
          label: showsReroll
            ? 'Reroll volume seed'
            : 'Apply current volume seed',
          visibility: 'collapsed',
          onClick: showsReroll ? reseedVolume : applySeed,
        },
      ]}
      className="seed-section"
      lock={{
        isLocked: isRandomizerLocked,
        label: 'Seed randomizer',
        onToggle: () => toggleRandomizerLock('seed'),
      }}
      randomize={{
        label: 'Randomize seed',
        onClick: randomizeSeedSection,
      }}
      sectionId="volume-seed"
      titleContextAction={{
        label: 'Open 3D seed designer',
        onClick: onSeedDesignerOpen,
      }}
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
        <div className="seed-mode-actions">
          <Select
            ariaLabel="Volume seed mode"
            options={VOLUME_SEED_PATTERN_OPTIONS}
            value={seedPatternId}
            onChange={(value) => {
              selectSeedPattern(value as VolumeSeedPatternId);
              applySeed();
            }}
          />
          <SeedPresetMenu
            ariaLabel={`${pattern.name} 3D seed presets`}
            presets={modePresets}
            onSelect={selectSeedPreset}
          />
        </div>
      </ControlFieldRow>

      <VolumeSeedParameterControls
        dimensions={gridDimensions}
        parameters={seedParameters}
        patternId={seedPatternId}
        region={seedRegion}
        variant="compact"
      />

      <VolumeSeedRegionControls
        dimensions={gridDimensions}
        region={seedRegion}
        variant="compact"
      />

      <Switch
        checked={seedInverted}
        label="Invert seed"
        onChange={(inverted) => {
          setSeedInverted(inverted);
          applySeed();
        }}
      />

      <ControlFieldRow
        label={(
          <VolumeControlLockLabel
            label="Age Stamp"
            target="seedAgeStamp"
          />
        )}
      >
        <Select
          ariaLabel="Volume seed age stamp"
          options={SEED_AGE_STAMP_OPTIONS}
          value={seedAgeStampMode}
          onChange={(value) => {
            setSeedAgeStampMode(value as SeedAgeStampMode);
            applySeed();
          }}
        />
      </ControlFieldRow>

      <div className={`seed-actions ${showsReroll ? 'has-reroll' : ''}`}>
        <ButtonGroup
          ariaLabel="Volume seed apply actions"
          fullWidth
        >
          <ButtonGroupButton
            icon={<Grid2x2Check size={14} strokeWidth={2.4} />}
            onClick={applySeed}
          >
            Apply
          </ButtonGroupButton>
          {showsReroll && (
            <ButtonGroupButton
              icon={<Sprout size={14} strokeWidth={2.4} />}
              onClick={reseedVolume}
            >
              Reroll
            </ButtonGroupButton>
          )}
        </ButtonGroup>
        <Button onClick={onSeedDesignerOpen}>
          Designer
        </Button>
      </div>
    </CollapsibleSection>
  );
}
