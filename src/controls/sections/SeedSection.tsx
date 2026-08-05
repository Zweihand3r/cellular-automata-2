import { Grid2x2Check, Sprout } from 'lucide-react';
import { SEED_AGE_STAMP_OPTIONS, type SeedAgeStampMode } from '../../constants/seedOptions';
import {
  getSeedPattern,
  SEED_PATTERNS,
} from '../../simulation/seeding/seedPatterns';
import { SEED_PRESETS } from '../../simulation/seeding/seedPresets';
import type {
  SeedModeId,
} from '../../simulation/seeding/seedTypes';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { useRandomizerStore } from '../../state/useRandomizerStore';
import { Button } from '../components/ui/Button';
import { ButtonGroup, ButtonGroupButton } from '../components/ui/ButtonGroup';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlLockLabel } from '../components/domain/randomizer/ControlLockLabel';
import { SeedPresetMenu } from '../components/domain/seeding/SeedPresetMenu';
import { Switch } from '../components/ui/Switch';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { Select } from '../components/ui/Select';
import { ImageSeedControls } from './ImageSeedControls';
import { InstrumentSeedParameterControls } from './InstrumentSeedParameterControls';
import { InstrumentSeedRegionControls } from './InstrumentSeedRegionControls';
import '../components/domain/seeding/SeedSectionLayout.css';

export type SeedSectionProps = {
  onSeedDesignerOpen: () => void;
};

export function SeedSection({ onSeedDesignerOpen }: SeedSectionProps) {
  const seedModeId = useInstrumentStore((state) => state.seedModeId);
  const seedPatternId = useInstrumentStore((state) => state.seedPatternId);
  const seedParameters = useInstrumentStore((state) => state.seedParameters);
  const seedRegion = useInstrumentStore((state) => state.seedRegion);
  const seedAgeStampMode = useInstrumentStore((state) => state.seedAgeStampMode);
  const seedInverted = useInstrumentStore((state) => state.seedInverted);
  const gridMetrics = useInstrumentStore((state) => state.gridMetrics);
  const applyCurrentSeed = useInstrumentStore((state) => state.applyCurrentSeed);
  const rerollSeed = useInstrumentStore((state) => state.rerollSeed);
  const selectSeedMode = useInstrumentStore((state) => state.selectSeedMode);
  const selectSeedPreset = useInstrumentStore(
    (state) => state.selectSeedPreset,
  );
  const setSeedAgeStampMode = useInstrumentStore((state) => state.setSeedAgeStampMode);
  const setSeedInverted = useInstrumentStore((state) => state.setSeedInverted);
  const isRandomizerLocked = useRandomizerStore((state) => state.locks.seed);
  const randomizeSeedSection = useRandomizerStore((state) => state.randomizeSeedSection);
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);
  const pattern = getSeedPattern(seedPatternId);
  const isImageMode = seedModeId === 'image';
  const showsReroll = !isImageMode && pattern.stochastic;
  const modePresets = SEED_PRESETS.filter(
    (preset) => preset.patternId === seedPatternId,
  );

  return (
    <CollapsibleSection
      controls={[
        {
          icon: Grid2x2Check,
          label: 'Apply current seed',
          onClick: applyCurrentSeed,
        },
        {
          hidden: !showsReroll,
          icon: Sprout,
          label: 'Reroll seed',
          onClick: rerollSeed,
        },
      ]}
      className="seed-section"
      sectionId="seed"
      randomize={{
        label: 'Randomize seed',
        onClick: randomizeSeedSection,
      }}
      lock={{
        isLocked: isRandomizerLocked,
        label: 'Seed randomizer',
        onToggle: () => toggleRandomizerLock('seed'),
      }}
      titleContextAction={{
        label: 'Open seed designer',
        onClick: onSeedDesignerOpen,
      }}
      title="Seed"
    >
      <ControlFieldRow
        label={<ControlLockLabel label="Mode" target="seedMode" />}
      >
        <div className="seed-mode-actions">
          <Select
            ariaLabel="Seed mode"
            value={seedModeId}
            options={[
              ...SEED_PATTERNS.map((seedPattern) => ({
                value: seedPattern.id,
                label: seedPattern.name,
              })),
              { value: 'image', label: 'Image' },
            ]}
            onChange={(nextModeId) => {
              selectSeedMode(nextModeId as SeedModeId);
              applyCurrentSeed();
            }}
          />
          {!isImageMode && (
            <SeedPresetMenu
              ariaLabel={`${pattern.name} seed presets`}
              presets={modePresets}
              onSelect={selectSeedPreset}
            />
          )}
        </div>
      </ControlFieldRow>

      {isImageMode ? (
        <ImageSeedControls liveApply />
      ) : (
        <>
          <InstrumentSeedParameterControls
            gridMetrics={gridMetrics}
            parameters={seedParameters}
            patternId={seedPatternId}
            region={seedRegion}
            variant="compact"
          />

          <InstrumentSeedRegionControls
            gridMetrics={gridMetrics}
            region={seedRegion}
            variant="compact"
          />

          <Switch
            checked={seedInverted}
            label="Invert seed"
            onChange={(inverted) => {
              setSeedInverted(inverted);
              applyCurrentSeed();
            }}
          />

          <ControlFieldRow
            label={(
              <ControlLockLabel
                label="Age Stamp"
                target="seedAgeStamp"
              />
            )}
          >
            <Select
              ariaLabel="Seed age stamp"
              value={seedAgeStampMode}
              options={SEED_AGE_STAMP_OPTIONS}
              onChange={(nextAgeStampMode) => {
                setSeedAgeStampMode(nextAgeStampMode as SeedAgeStampMode);
                applyCurrentSeed();
              }}
            />
          </ControlFieldRow>
        </>
      )}

      <div className={`seed-actions ${showsReroll ? 'has-reroll' : ''}`}>
        <ButtonGroup
          ariaLabel="Seed apply actions"
          fullWidth
        >
          <ButtonGroupButton
            icon={<Grid2x2Check size={14} strokeWidth={2.4} />}
            onClick={applyCurrentSeed}
          >
            Apply
          </ButtonGroupButton>
          {showsReroll && (
            <ButtonGroupButton
              icon={<Sprout size={14} strokeWidth={2.4} />}
              onClick={rerollSeed}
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
