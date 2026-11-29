import { Grid2x2Check, Sprout } from 'lucide-react';
import { SEED_AGE_STAMP_OPTIONS, type SeedAgeStampMode } from '../../constants/seedOptions';
import {
  getSeedPattern,
  isSeedPatternStochastic,
} from '../../simulation/seeding/seedPatterns';
import { SEED_PRESETS } from '../../simulation/seeding/seedPresets';
import type {
  SeedModeId,
  SeedRegion,
} from '../../simulation/seeding/seedTypes';
import {
  applyCurrentSeedWithPatternRulePolicy,
  reseedCanvasWithPatternRulePolicy,
} from '../../state/patternSeedActions';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { useRandomizerStore } from '../../state/useRandomizerStore';
import { NavigationButton } from '../components/ui/NavigationButton';
import { ButtonGroup, ButtonGroupButton } from '../components/ui/ButtonGroup';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlLockLabel } from '../components/domain/randomizer/ControlLockLabel';
import { SeedRegionShortcutControls } from '../components/domain/seeding/SeedRegionShortcutControls';
import { SEED_MODE_OPTIONS } from '../components/domain/seeding/seedControlOptions';
import { SeedPresetMenu } from '../components/domain/seeding/SeedPresetMenu';
import { ToolbarSeedPresetMenu } from '../components/domain/seeding/ToolbarSeedPresetMenu';
import { Switch } from '../components/ui/Switch';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { Select } from '../components/ui/select/Select';
import { ToolbarSelect } from '../components/ui/select/ToolbarSelect';
import { ImageSeedControls } from './ImageSeedControls';
import { InstrumentFixedSeedControls } from './InstrumentFixedSeedControls';
import { InstrumentSeedParameterControls } from './InstrumentSeedParameterControls';
import { InstrumentSeedRegionControls } from './InstrumentSeedRegionControls';
import { InstrumentSeedWarpControls } from './InstrumentSeedWarpControls';
import '../components/domain/seeding/SeedSectionLayout.css';

export type SeedSectionProps = {
  onPatternCatalogueOpen: () => void;
  onSeedDesignerOpen: () => void;
};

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
  const showsReroll = !isImageMode
    && !isFixedMode
    && isSeedPatternStochastic(seedPatternId, seedParameters);
  const modePresets = SEED_PRESETS.filter(
    (preset) => preset.patternId === seedPatternId,
  );
  const handleSeedModeChange = async (nextModeId: string) => {
    const modeId = nextModeId as SeedModeId;

    await selectSeedMode(modeId);

    if (useInstrumentStore.getState().seedModeId === modeId) {
      await applyCurrentSeedWithPatternRulePolicy();
    }
  };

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
              onChange={handleSeedModeChange}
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
          onClick: reseedCanvasWithPatternRulePolicy,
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
            options={SEED_MODE_OPTIONS}
            onChange={handleSeedModeChange}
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

              <InstrumentSeedWarpControls
                gridMetrics={gridMetrics}
                parameters={seedParameters}
                patternId={seedPatternId}
                region={seedRegion}
                variant="compact"
              />

              <Switch
                checked={seedInverted}
                label="Invert seed"
                onChange={(inverted) => {
                  setSeedInverted(inverted);
                  applyCurrentSeedWithPatternRulePolicy();
                }}
              />
            </>
          )}

          <ControlFieldRow
            label={(
              <ControlLockLabel
                label="Age stamp"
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
                applyCurrentSeedWithPatternRulePolicy();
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
            onClick={applyCurrentSeedWithPatternRulePolicy}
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
        <NavigationButton onClick={onSeedDesignerOpen}>
          Designer
        </NavigationButton>
      </div>
    </CollapsibleSection>
  );
}
