import { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Contrast,
  CornerDownLeft,
  Dices,
  FlipHorizontal2,
  FlipVertical2,
  Grid2x2Check,
} from 'lucide-react';
import { SEED_PRESETS } from '../../simulation/seeding/seedPresets';
import {
  getSeedPattern,
  SEED_PATTERNS,
} from '../../simulation/seeding/seedPatterns';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { Button } from '../components/Button';
import { ButtonGroup, ButtonGroupButton } from '../components/ButtonGroup';
import { Checkbox } from '../components/Checkbox';
import { ScreenBackButton } from '../components/ScreenBackButton';
import { useClosedPanelScrollMemory } from '../hooks/useClosedPanelScrollMemory';
import { useOverlayScrollbar } from '../hooks/useOverlayScrollbar';
import { SeedParameterControls } from '../sections/SeedSection';
import './SeedDesignerScreen.css';

type SeedDesignerScreenProps = {
  onBack: () => void;
};

export function SeedDesignerScreen({ onBack }: SeedDesignerScreenProps) {
  const scrollMemoryRef = useClosedPanelScrollMemory('seed-designer');
  const { scrollbar, setScrollElement: contentRef } =
    useOverlayScrollbar<HTMLDivElement>(scrollMemoryRef);
  const [isPresetListOpen, setIsPresetListOpen] = useState(true);
  const [showCurrentModeOnly, setShowCurrentModeOnly] = useState(true);
  const seedPatternId = useInstrumentStore((state) => state.seedPatternId);
  const seedParameters = useInstrumentStore((state) => state.seedParameters);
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
  const transformSeedPreview = useInstrumentStore((state) => state.transformSeedPreview);
  const randomizeSeedValue = useInstrumentStore((state) => state.randomizeSeedValue);
  const pattern = getSeedPattern(seedPatternId);
  const isPlanetMode = displayMode === 'planet';
  const visiblePresets = showCurrentModeOnly
    ? SEED_PRESETS.filter((preset) => preset.patternId === seedPatternId)
    : SEED_PRESETS;
  const PresetToggleIcon = isPresetListOpen ? ChevronDown : ChevronRight;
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
      <div className="seed-designer-header">
        <div className="panel-screen-heading">
          <ScreenBackButton onBack={onBack} />
          <div className="panel-screen-title">
            <span>Seed Designer</span>
          </div>
        </div>
      </div>

      <div
        className="seed-designer-content"
        ref={contentRef}
      >
        {!isPlanetMode && (
          <div className="seed-designer-editor">
            <label className="select-row">
              <span>Mode</span>
              <select
                className="visual-select"
                value={seedPatternId}
                onChange={(event) =>
                  selectSeedPattern(event.currentTarget.value as typeof seedPatternId)
                }
              >
                {SEED_PATTERNS.map((seedPattern) => (
                  <option key={seedPattern.id} value={seedPattern.id}>
                    {seedPattern.name}
                  </option>
                ))}
              </select>
            </label>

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
          </div>
        )}

        <div className="seed-preset-panel">
          <button
            type="button"
            className="seed-preset-panel-heading"
            aria-expanded={isPresetListOpen}
            onClick={() => setIsPresetListOpen((isOpen) => !isOpen)}
          >
            <PresetToggleIcon size={16} strokeWidth={2.4} />
            <span>Presets</span>
          </button>

          {isPresetListOpen && (
            <div className="seed-preset-panel-content">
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
            </div>
          )}
        </div>
      </div>
      {scrollbar}
    </div>
  );
}
