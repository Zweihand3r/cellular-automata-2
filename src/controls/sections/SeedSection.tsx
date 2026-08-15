import { Grid2x2Check, Sprout } from 'lucide-react';
import { SEED_AGE_STAMP_OPTIONS, type SeedAgeStampMode } from '../../constants/seedOptions';
import {
  getSeedPattern,
  SEED_PATTERNS,
} from '../../simulation/seeding/seedPatterns';
import { SEED_PRESETS } from '../../simulation/seeding/seedPresets';
import type {
  SeedModeId,
  SeedRegion,
} from '../../simulation/seeding/seedTypes';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { useRandomizerStore } from '../../state/useRandomizerStore';
import { Button } from '../components/ui/Button';
import { ButtonGroup, ButtonGroupButton } from '../components/ui/ButtonGroup';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlLockLabel } from '../components/domain/randomizer/ControlLockLabel';
import { SeedRegionShortcutControls } from '../components/domain/seeding/SeedRegionShortcutControls';
import { SeedPresetMenu } from '../components/domain/seeding/SeedPresetMenu';
import { ToolbarSeedPresetMenu } from '../components/domain/seeding/ToolbarSeedPresetMenu';
import { Switch } from '../components/ui/Switch';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { Select } from '../components/ui/Select';
import { ToolbarSelect } from '../components/ui/ToolbarSelect';
import { ImageSeedControls } from './ImageSeedControls';
import { InstrumentFixedSeedControls } from './InstrumentFixedSeedControls';
import { InstrumentSeedParameterControls } from './InstrumentSeedParameterControls';
import { InstrumentSeedRegionControls } from './InstrumentSeedRegionControls';
import '../components/domain/seeding/SeedSectionLayout.css';

export type SeedSectionProps = {
  onPatternCatalogueOpen: () => void;
  onSeedDesignerOpen: () => void;
};

const SEED_MODE_OPTIONS = [
  ...SEED_PATTERNS.map((seedPattern) => ({
    value: seedPattern.id,
    label: seedPattern.name,
  })),
  { value: 'fixed', label: 'Fixed' },
  { value: 'image', label: 'Image' },
];

export function SeedSection({
  onPatternCatalogueOpen,
  onSeedDesignerOpen,
}: SeedSectionProps) {
  const seedModeId = useInstrumentStore((state) => state.seedModeId);
  const seedPatternId = useInstrumentStore((state) => state.seedPatternId);
  const seedParameters = useInstrumentStore((state) => state.seedParameters);
  const seedRegion = useInstrumentStore((state) => state.seedRegion);
  const seedAgeStampMode = useInstrumentStore((state) => state.seedAgeStampMode);
  const seedInverted = useInstrumentStore((state) => state.seedInverted);
  const gridMetrics = useInstrumentStore((state) => state.gridMetrics);
  const applyCurrentSeed = useInstrumentStore((state) => state.applyCurrentSeed);
  const reseedCanvas = useInstrumentStore((state) => state.reseedCanvas);
  const rerollSeed = useInstrumentStore((state) => state.rerollSeed);
  const selectSeedMode = useInstrumentStore((state) => state.selectSeedMode);
  const selectSeedPreset = useInstrumentStore(
    (state) => state.selectSeedPreset,
  );
  const setSeedAgeStampMode = useInstrumentStore((state) => state.setSeedAgeStampMode);
  const setSeedInverted = useInstrumentStore((state) => state.setSeedInverted);
  const setSeedRegion = useInstrumentStore((state) => state.setSeedRegion);
  const isRandomizerLocked = useRandomizerStore((state) => state.locks.seed);
  const randomizeSeedSection = useRandomizerStore((state) => state.randomizeSeedSection);
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);
  const pattern = getSeedPattern(seedPatternId);
  const isImageMode = seedModeId === 'image';
  const isFixedMode = seedModeId === 'fixed';
  const showsReroll = !isImageMode && !isFixedMode && pattern.stochastic;
  const modePresets = SEED_PRESETS.filter(
    (preset) => preset.patternId === seedPatternId,
  );

  return (
    <CollapsibleSection
      controls={[
        {
          id: 'seed-mode',
          visibility: 'collapsed',
          content: (
            <ToolbarSelect
              ariaLabel="Seed mode"
              maxWidth={60}
              options={SEED_MODE_OPTIONS}
              value={seedModeId}
              onChange={(nextModeId) => {
                selectSeedMode(nextModeId as SeedModeId);
                applyCurrentSeed();
              }}
            />
          ),
        },
        {
          id: 'seed-presets',
          hidden: isImageMode || isFixedMode || modePresets.length === 0,
          visibility: 'collapsed',
          content: (
            <ToolbarSeedPresetMenu
              areaControls={(
                <SeedRegionShortcutControls
                  dimensions={{
                    height: gridMetrics.rows,
                    width: gridMetrics.columns,
                  }}
                  region={seedRegion}
                  onChange={(nextRegion) => (
                    setSeedRegion(nextRegion as SeedRegion)
                  )}
                />
              )}
              ariaLabel={`${pattern.name} seed presets`}
              presets={modePresets}
              onSelect={selectSeedPreset}
            />
          ),
        },
        {
          id: 'seed-sprout',
          icon: Sprout,
          label: showsReroll ? 'Reroll seed' : 'Apply current seed',
          visibility: 'collapsed',
          onClick: reseedCanvas,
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
      titleContextAction={isFixedMode
        ? undefined
        : {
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
            options={SEED_MODE_OPTIONS}
            onChange={(nextModeId) => {
              selectSeedMode(nextModeId as SeedModeId);
              applyCurrentSeed();
            }}
          />
          {!isImageMode && !isFixedMode && (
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
          {isFixedMode ? (
            <InstrumentFixedSeedControls
              gridMetrics={gridMetrics}
              onPatternCatalogueOpen={onPatternCatalogueOpen}
            />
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
            </>
          )}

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

      <div className={`seed-actions ${showsReroll ? 'has-reroll' : ''} ${
        isFixedMode ? 'is-fixed' : ''
      }`}>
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
        {!isFixedMode && (
          <Button onClick={onSeedDesignerOpen}>
            Designer
          </Button>
        )}
      </div>
    </CollapsibleSection>
  );
}
