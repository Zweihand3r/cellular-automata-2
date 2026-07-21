import { useEffect, useState } from 'react';
import {
  Contrast,
  CornerDownLeft,
  Dices,
  FlipHorizontal2,
  FlipVertical2,
  Grid2x2Check,
} from 'lucide-react';
import { SEED_AGE_STAMP_OPTIONS, type SeedAgeStampMode } from '../../constants/seedOptions';
import { SEED_PRESETS } from '../../simulation/seeding/seedPresets';
import {
  getSeedPattern,
  SEED_PATTERNS,
} from '../../simulation/seeding/seedPatterns';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { useRandomizerStore } from '../../state/useRandomizerStore';
import { Button } from '../components/Button';
import {
  ButtonGroup,
  ButtonGroupButton,
  ButtonGroupToggle,
} from '../components/ButtonGroup';
import { Checkbox } from '../components/Checkbox';
import { CollapseSectionsButton } from '../components/CollapseSectionsButton';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { LockToggle } from '../components/LockToggle';
import { PanelScreenHeader } from '../components/PanelScreenHeader';
import { Select } from '../components/Select';
import { useClosedPanelScrollMemory } from '../hooks/useClosedPanelScrollMemory';
import { useOverlayScrollbar } from '../hooks/useOverlayScrollbar';
import { SeedParameterControls } from '../sections/SeedSection';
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
  const seedPatternId = useInstrumentStore((state) => state.seedPatternId);
  const seedParameters = useInstrumentStore((state) => state.seedParameters);
  const seedAgeStampMode = useInstrumentStore((state) => state.seedAgeStampMode);
  const seedValue = useInstrumentStore((state) => state.seedValue);
  const gridMetrics = useInstrumentStore((state) => state.gridMetrics);
  const displayMode = useInstrumentStore((state) => state.displayMode);
  const applyCurrentSeed = useInstrumentStore((state) => state.applyCurrentSeed);
  const beginSeedDesignerPreview = useInstrumentStore((state) => state.beginSeedDesignerPreview);
  const endSeedDesignerPreview = useInstrumentStore((state) => state.endSeedDesignerPreview);
  const selectSeedPattern = useInstrumentStore((state) => state.selectSeedPattern);
  const selectSeedPreset = useInstrumentStore((state) => state.selectSeedPreset);
  const selectSeedPresetPreview = useInstrumentStore((state) => state.selectSeedPresetPreview);
  const setSeedValue = useInstrumentStore((state) => state.setSeedValue);
  const setSeedAgeStampMode = useInstrumentStore((state) => state.setSeedAgeStampMode);
  const transformSeedPreview = useInstrumentStore((state) => state.transformSeedPreview);
  const randomizeSeedValue = useInstrumentStore((state) => state.randomizeSeedValue);
  const seedLockBehavior = useRandomizerStore((state) => state.seedLockBehavior);
  const setSeedLockBehavior = useRandomizerStore((state) => state.setSeedLockBehavior);
  const pattern = getSeedPattern(seedPatternId);
  const isPlanetMode = displayMode === 'planet';
  const visiblePresets = showCurrentModeOnly
    ? SEED_PRESETS.filter((preset) => preset.patternId === seedPatternId)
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
                value={seedPatternId}
                options={SEED_PATTERNS.map((seedPattern) => ({
                  value: seedPattern.id,
                  label: seedPattern.name,
                }))}
                onChange={(nextPatternId) =>
                  selectSeedPattern(nextPatternId as typeof seedPatternId)
                }
              />
            </div>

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

            <div className="seed-designer-transform-actions">
              <Button
                icon={<Contrast size={14} strokeWidth={2.4} />}
                onClick={() => transformSeedPreview('invert')}
              >
                Invert
              </Button>
              <ButtonGroup
                ariaLabel="Seed designer flip actions"
                fullWidth
              >
                <ButtonGroupButton
                  icon={<FlipHorizontal2 size={14} strokeWidth={2.4} />}
                  onClick={() => transformSeedPreview('flip-x')}
                >
                  Flip X
                </ButtonGroupButton>
                <ButtonGroupButton
                  icon={<FlipVertical2 size={14} strokeWidth={2.4} />}
                  onClick={() => transformSeedPreview('flip-y')}
                >
                  Flip Y
                </ButtonGroupButton>
              </ButtonGroup>
            </div>

            <div className="seed-lock-behavior-row">
              <span>When Locked</span>
              <ButtonGroup
                ariaLabel="Locked seed behavior"
                className="seed-lock-behavior-options"
                sizing="content"
              >
                <ButtonGroupToggle
                  pressed={seedLockBehavior === 'keep-grid'}
                  onToggle={() => setSeedLockBehavior('keep-grid')}
                >
                  Keep Grid
                </ButtonGroupToggle>
                <ButtonGroupToggle
                  pressed={seedLockBehavior === 'reapply'}
                  onToggle={() => setSeedLockBehavior('reapply')}
                >
                  Reapply Seed
                </ButtonGroupToggle>
              </ButtonGroup>
            </div>
          </div>
        )}

        <CollapsibleSection
          icon={Grid2x2Check}
          sectionId="seed-designer-presets"
          title="Presets"
        >
          <Checkbox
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
