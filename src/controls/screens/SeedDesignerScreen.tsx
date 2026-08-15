import { useState } from 'react';
import {
  CornerDownLeft,
  Dices,
  Grid2x2Check,
} from 'lucide-react';
import { SEED_AGE_STAMP_OPTIONS, type SeedAgeStampMode } from '../../constants/seedOptions';
import { SEED_PRESETS } from '../../simulation/seeding/seedPresets';
import {
  getSeedPattern,
  SEED_PATTERNS,
} from '../../simulation/seeding/seedPatterns';
import type { SeedModeId } from '../../simulation/seeding/seedTypes';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { Button } from '../components/ui/Button';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlLockLabel } from '../components/domain/randomizer/ControlLockLabel';
import { Switch } from '../components/ui/Switch';
import { CollapseSectionsButton } from '../components/layout/CollapseSectionsButton';
import {
  CollapsibleSection,
  CollapsibleSectionStack,
} from '../components/layout/CollapsibleSection';
import {
  PanelScreen,
  PanelScreenContent,
  PanelScreenInset,
} from '../components/layout/PanelScreen';
import { PanelScreenHeader } from '../components/layout/PanelScreenHeader';
import { SeedLockBehaviorControl } from '../components/domain/randomizer/SeedLockBehaviorControl';
import { SeedValueControl } from '../components/domain/seeding/SeedValueControl';
import { Select } from '../components/ui/Select';
import { usePanelScreenScroll } from '../hooks/usePanelScreenScroll';
import { ImageSeedControls } from '../sections/ImageSeedControls';
import { InstrumentSeedParameterControls } from '../sections/InstrumentSeedParameterControls';
import { InstrumentSeedRegionControls } from '../sections/InstrumentSeedRegionControls';
import { InstrumentFixedSeedDesignerControls } from '../sections/InstrumentFixedSeedDesignerControls';
import { SeedLineageStampControl } from '../sections/lineage/SeedLineageStampControl';
import './SeedDesignerScreen.css';

type SeedDesignerScreenProps = {
  onBack: () => void;
  onPatternCatalogueOpen: () => void;
};

export function SeedDesignerScreen({
  onBack,
  onPatternCatalogueOpen,
}: SeedDesignerScreenProps) {
  const { contentRef, scrollbar } = usePanelScreenScroll({
    screen: 'seed-designer',
  });
  const [showCurrentModeOnly, setShowCurrentModeOnly] = useState(true);
  const seedModeId = useInstrumentStore((state) => state.seedModeId);
  const seedPatternId = useInstrumentStore((state) => state.seedPatternId);
  const seedParameters = useInstrumentStore((state) => state.seedParameters);
  const seedRegion = useInstrumentStore((state) => state.seedRegion);
  const seedAgeStampMode = useInstrumentStore((state) => state.seedAgeStampMode);
  const seedInverted = useInstrumentStore((state) => state.seedInverted);
  const imageSeedInterpretation = useInstrumentStore(
    (state) => state.imageSeedInterpretation,
  );
  const seedValue = useInstrumentStore((state) => state.seedValue);
  const gridMetrics = useInstrumentStore((state) => state.gridMetrics);
  const displayMode = useInstrumentStore((state) => state.displayMode);
  const applyCurrentSeed = useInstrumentStore((state) => state.applyCurrentSeed);
  const selectSeedMode = useInstrumentStore((state) => state.selectSeedMode);
  const selectSeedPreset = useInstrumentStore((state) => state.selectSeedPreset);
  const selectSeedPresetPreview = useInstrumentStore((state) => state.selectSeedPresetPreview);
  const setSeedValue = useInstrumentStore((state) => state.setSeedValue);
  const setSeedAgeStampMode = useInstrumentStore((state) => state.setSeedAgeStampMode);
  const setSeedInverted = useInstrumentStore((state) => state.setSeedInverted);
  const randomizeSeedValue = useInstrumentStore((state) => state.randomizeSeedValue);
  const pattern = getSeedPattern(seedPatternId);
  const isImageMode = seedModeId === 'image';
  const isFixedMode = seedModeId === 'fixed';
  const isPlanetMode = displayMode === 'planet';
  const visiblePresets = showCurrentModeOnly
    ? isImageMode || isFixedMode
      ? []
      : SEED_PRESETS.filter((preset) => preset.patternId === seedPatternId)
    : SEED_PRESETS;
  const handleApplyAndBack = () => {
    applyCurrentSeed();
    onBack();
  };

  return (
    <PanelScreen>
      <PanelScreenHeader
        actions={(
          <CollapseSectionsButton sectionIds={['seed-designer-presets']} />
        )}
        title="Seed Designer"
        onBack={onBack}
      />

      <PanelScreenContent
        className="seed-designer-content"
        ref={contentRef}
      >
        {!isPlanetMode && (
          <PanelScreenInset className="seed-designer-editor">
            <ControlFieldRow
              label={<ControlLockLabel label="Mode" target="seedMode" />}
            >
              <Select
                ariaLabel="Seed designer mode"
                value={seedModeId}
                options={[
                  ...SEED_PATTERNS.map((seedPattern) => ({
                    value: seedPattern.id,
                    label: seedPattern.name,
                  })),
                  { value: 'fixed', label: 'Fixed' },
                  { value: 'image', label: 'Image' },
                ]}
                onChange={(nextModeId) =>
                  selectSeedMode(nextModeId as SeedModeId)}
              />
            </ControlFieldRow>

            {isImageMode ? (
              <ImageSeedControls
                liveApply={false}
                showCellSizeControl
              />
            ) : (
              <>
                {isFixedMode ? (
                  <InstrumentFixedSeedDesignerControls
                    onPatternCatalogueOpen={onPatternCatalogueOpen}
                  />
                ) : (
                  <>
                    {pattern.stochastic && (
                      <SeedValueControl
                        actionIcon={<Dices size={18} strokeWidth={2.25} />}
                        actionLabel="New seed value"
                        value={seedValue}
                        onChange={setSeedValue}
                        onReroll={randomizeSeedValue}
                      />
                    )}

                    <InstrumentSeedParameterControls
                      gridMetrics={gridMetrics}
                      liveApply={false}
                      parameters={seedParameters}
                      patternId={seedPatternId}
                      region={seedRegion}
                    />

                    <InstrumentSeedRegionControls
                      gridMetrics={gridMetrics}
                      liveApply={false}
                      region={seedRegion}
                    />

                    <Switch
                      checked={seedInverted}
                      label="Invert seed"
                      onChange={setSeedInverted}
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
                    ariaLabel="Seed designer age stamp"
                    value={seedAgeStampMode}
                    options={SEED_AGE_STAMP_OPTIONS}
                    onChange={(nextAgeStampMode) =>
                      setSeedAgeStampMode(nextAgeStampMode as SeedAgeStampMode)
                    }
                  />
                </ControlFieldRow>
              </>
            )}

            {(!isImageMode || imageSeedInterpretation !== 'hue') && (
              <SeedLineageStampControl hideWhenSingleLineage />
            )}

            <div className="seed-designer-actions">
              <Button
                icon={<Grid2x2Check size={14} strokeWidth={2.4} />}
                onClick={applyCurrentSeed}
              >
                Apply
              </Button>
              <Button
                icon={<CornerDownLeft size={14} strokeWidth={2.4} />}
                onClick={handleApplyAndBack}
              >
                Apply & Back
              </Button>
            </div>

            <div className="seed-designer-divider" />

            <SeedLockBehaviorControl />
          </PanelScreenInset>
        )}

        <CollapsibleSectionStack>
          <CollapsibleSection
            sectionId="seed-designer-presets"
            title="Presets"
          >
            {!isImageMode && !isFixedMode && (
              <InstrumentSeedRegionControls
                gridMetrics={gridMetrics}
                liveApply={isPlanetMode}
                region={seedRegion}
                variant="compact"
              />
            )}

            <Switch
              checked={showCurrentModeOnly}
              label="Current mode only"
              onChange={setShowCurrentModeOnly}
            />

            <div
              aria-label="Seed presets"
              className="seed-preset-list"
              role="group"
            >
              {visiblePresets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className="seed-preset-item"
                  onClick={() => {
                    if (isPlanetMode) {
                      selectSeedPreset(preset);
                      return;
                    }

                    selectSeedPresetPreview(preset);
                  }}
                >
                  <span>{preset.name}</span>
                  <span>{getSeedPattern(preset.patternId).name}</span>
                </button>
              ))}
            </div>
          </CollapsibleSection>
        </CollapsibleSectionStack>
      </PanelScreenContent>
      {scrollbar}
    </PanelScreen>
  );
}
