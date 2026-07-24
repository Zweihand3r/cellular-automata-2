import { useEffect, useState } from 'react';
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
import { Button } from '../components/Button';
import { Switch } from '../components/Switch';
import { CollapseSectionsButton } from '../components/CollapseSectionsButton';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { LockToggle } from '../components/LockToggle';
import { PanelScreenHeader } from '../components/PanelScreenHeader';
import { SeedLockBehaviorControl } from '../components/SeedLockBehaviorControl';
import { Select } from '../components/Select';
import { useClosedPanelScrollMemory } from '../hooks/useClosedPanelScrollMemory';
import { useOverlayScrollbar } from '../hooks/useOverlayScrollbar';
import { SeedParameterControls } from '../sections/SeedSection';
import { ImageSeedControls } from '../sections/ImageSeedControls';
import { SeedLineageStampControl } from '../sections/lineage/SeedLineageStampControl';
import './SeedDesignerScreen.css';

type SeedDesignerScreenProps = {
  onBack: () => void;
};

export function SeedDesignerScreen({ onBack }: SeedDesignerScreenProps) {
  const scrollMemoryRef = useClosedPanelScrollMemory('seed-designer');
  const { scrollbar, setScrollElement: contentRef } =
    useOverlayScrollbar<HTMLDivElement>(scrollMemoryRef);
  const [showCurrentModeOnly, setShowCurrentModeOnly] = useState(true);
  const seedModeId = useInstrumentStore((state) => state.seedModeId);
  const seedPatternId = useInstrumentStore((state) => state.seedPatternId);
  const seedParameters = useInstrumentStore((state) => state.seedParameters);
  const seedAgeStampMode = useInstrumentStore((state) => state.seedAgeStampMode);
  const seedInverted = useInstrumentStore((state) => state.seedInverted);
  const seedValue = useInstrumentStore((state) => state.seedValue);
  const gridMetrics = useInstrumentStore((state) => state.gridMetrics);
  const displayMode = useInstrumentStore((state) => state.displayMode);
  const applyCurrentSeed = useInstrumentStore((state) => state.applyCurrentSeed);
  const beginSeedDesignerPreview = useInstrumentStore((state) => state.beginSeedDesignerPreview);
  const endSeedDesignerPreview = useInstrumentStore((state) => state.endSeedDesignerPreview);
  const selectSeedMode = useInstrumentStore((state) => state.selectSeedMode);
  const selectSeedPreset = useInstrumentStore((state) => state.selectSeedPreset);
  const selectSeedPresetPreview = useInstrumentStore((state) => state.selectSeedPresetPreview);
  const setSeedValue = useInstrumentStore((state) => state.setSeedValue);
  const setSeedAgeStampMode = useInstrumentStore((state) => state.setSeedAgeStampMode);
  const setSeedInverted = useInstrumentStore((state) => state.setSeedInverted);
  const randomizeSeedValue = useInstrumentStore((state) => state.randomizeSeedValue);
  const pattern = getSeedPattern(seedPatternId);
  const isImageMode = seedModeId === 'image';
  const isPlanetMode = displayMode === 'planet';
  const visiblePresets = showCurrentModeOnly
    ? isImageMode
      ? []
      : SEED_PRESETS.filter((preset) => preset.patternId === seedPatternId)
    : SEED_PRESETS;
  const handleApplyAndBack = () => {
    applyCurrentSeed();
    onBack();
  };

  useEffect(() => {
    if (isPlanetMode) {
      endSeedDesignerPreview();
      return undefined;
    }

    beginSeedDesignerPreview();

    return () => {
      endSeedDesignerPreview();
    };
  }, [beginSeedDesignerPreview, endSeedDesignerPreview, isPlanetMode]);

  return (
    <div className="seed-designer-screen overlay-scrollbar-host">
      <PanelScreenHeader
        actions={(
          <CollapseSectionsButton sectionIds={['seed-designer-presets']} />
        )}
        className="seed-designer-header"
        title="Seed Designer"
        onBack={onBack}
      />

      <div
        className="seed-designer-content"
        ref={contentRef}
      >
        {!isPlanetMode && (
          <div className="seed-designer-editor">
            <div className="select-row">
              <span className="seed-lock-label">
                <span>Mode</span>
                <LockToggle target="seedMode" />
              </span>
              <Select
                ariaLabel="Seed designer mode"
                value={seedModeId}
                options={[
                  ...SEED_PATTERNS.map((seedPattern) => ({
                    value: seedPattern.id,
                    label: seedPattern.name,
                  })),
                  { value: 'image', label: 'Image' },
                ]}
                onChange={(nextModeId) =>
                  selectSeedMode(nextModeId as SeedModeId)}
              />
            </div>

            {isImageMode ? (
              <ImageSeedControls
                liveApply={false}
                showCellSizeControl
              />
            ) : (
              <>
                {pattern.stochastic && (
                  <div className="seed-value-row">
                    <label>
                      <span>Seed value</span>
                      <input
                        type="text"
                        value={seedValue}
                        onChange={(event) => setSeedValue(event.currentTarget.value)}
                      />
                    </label>
                    <Button
                      aria-label="New seed value"
                      icon={<Dices size={18} strokeWidth={2.25} />}
                      title="New seed value"
                      onClick={randomizeSeedValue}
                    />
                  </div>
                )}

                <SeedParameterControls
                  gridMetrics={gridMetrics}
                  liveApply={false}
                  parameters={seedParameters}
                  patternId={seedPatternId}
                />

                <Switch
                  checked={seedInverted}
                  label="Invert seed"
                  onChange={setSeedInverted}
                />

                <div className="select-row">
                  <span className="seed-lock-label">
                    <span>Age Stamp</span>
                    <LockToggle target="seedAgeStamp" />
                  </span>
                  <Select
                    ariaLabel="Seed designer age stamp"
                    value={seedAgeStampMode}
                    options={SEED_AGE_STAMP_OPTIONS}
                    onChange={(nextAgeStampMode) =>
                      setSeedAgeStampMode(nextAgeStampMode as SeedAgeStampMode)
                    }
                  />
                </div>
              </>
            )}

            <SeedLineageStampControl hideWhenSingleLineage />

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
          </div>
        )}

        <CollapsibleSection
          sectionId="seed-designer-presets"
          title="Presets"
        >
          <Switch
            checked={showCurrentModeOnly}
            label="Current mode only"
            onChange={setShowCurrentModeOnly}
          />

          <div className="seed-preset-list">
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
      </div>
      {scrollbar}
    </div>
  );
}
