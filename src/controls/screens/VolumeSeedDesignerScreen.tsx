import { useEffect, useState } from 'react';
import {
  CornerDownLeft,
  Dices,
  Grid2x2Check,
} from 'lucide-react';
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
import type {
  VolumeSeedPatternId,
} from '../../simulation/volume/seeding/volumeSeedTypes';
import type {
  VolumeSeedInspectionAxis,
  VolumeSeedInspectionMode,
} from '../../state/volume/volumeTypes';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { Button } from '../components/ui/Button';
import { CollapseSectionsButton } from '../components/layout/CollapseSectionsButton';
import {
  CollapsibleSection,
  CollapsibleSectionStack,
} from '../components/layout/CollapsibleSection';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlRow } from '../components/layout/ControlRow';
import {
  PanelScreen,
  PanelScreenContent,
  PanelScreenInset,
} from '../components/layout/PanelScreen';
import { PanelScreenHeader } from '../components/layout/PanelScreenHeader';
import { SeedValueControl } from '../components/domain/seeding/SeedValueControl';
import { Select } from '../components/ui/Select';
import { Slider } from '../components/ui/Slider';
import { Switch } from '../components/ui/Switch';
import { usePanelScreenScroll } from '../hooks/usePanelScreenScroll';
import { VolumeControlLockLabel } from '../volume/VolumeControlLockLabel';
import { VolumeSeedLineageStampControl } from '../volume/VolumeSeedLineageStampControl';
import { VolumeSeedLockBehaviorControl } from '../volume/VolumeSeedLockBehaviorControl';
import { VolumeSeedParameterControls } from '../volume/VolumeSeedParameterControls';
import { VolumeSeedRegionControls } from '../volume/VolumeSeedRegionControls';
import './SeedDesignerScreen.css';
import './VolumeSeedDesignerScreen.css';

const INSPECTION_MODE_OPTIONS = [
  { label: 'Whole', value: 'whole' },
  { label: 'Cutaway', value: 'cutaway' },
  { label: 'Slice', value: 'slice' },
] as const;
const INSPECTION_AXIS_OPTIONS = [
  { label: 'X', value: 'x' },
  { label: 'Y', value: 'y' },
  { label: 'Z', value: 'z' },
] as const;

export function VolumeSeedDesignerScreen({
  onBack,
}: {
  onBack: () => void;
}) {
  const { contentRef, scrollbar } = usePanelScreenScroll({
    screen: 'seed-designer',
  });
  const [showCurrentModeOnly, setShowCurrentModeOnly] = useState(true);
  const dimensions = useVolumeInstrumentStore(
    (state) => state.gridDimensions,
  );
  const seedAgeStampMode = useVolumeInstrumentStore(
    (state) => state.seedAgeStampMode,
  );
  const seedInspectionAxis = useVolumeInstrumentStore(
    (state) => state.seedInspectionAxis,
  );
  const seedInspectionMode = useVolumeInstrumentStore(
    (state) => state.seedInspectionMode,
  );
  const seedInspectionPosition = useVolumeInstrumentStore(
    (state) => state.seedInspectionPosition,
  );
  const seedInverted = useVolumeInstrumentStore(
    (state) => state.seedInverted,
  );
  const seedParameters = useVolumeInstrumentStore(
    (state) => state.seedParameters,
  );
  const seedRegion = useVolumeInstrumentStore(
    (state) => state.seedRegion,
  );
  const seedPatternId = useVolumeInstrumentStore(
    (state) => state.seedPatternId,
  );
  const seedValue = useVolumeInstrumentStore(
    (state) => state.seedValue,
  );
  const applySeed = useVolumeInstrumentStore(
    (state) => state.applySeed,
  );
  const beginSeedDesignerPreview = useVolumeInstrumentStore(
    (state) => state.beginSeedDesignerPreview,
  );
  const endSeedDesignerPreview = useVolumeInstrumentStore(
    (state) => state.endSeedDesignerPreview,
  );
  const randomizeSeedValue = useVolumeInstrumentStore(
    (state) => state.randomizeSeedValue,
  );
  const selectSeedPattern = useVolumeInstrumentStore(
    (state) => state.selectSeedPattern,
  );
  const selectSeedPresetPreview = useVolumeInstrumentStore(
    (state) => state.selectSeedPresetPreview,
  );
  const setSeedAgeStampMode = useVolumeInstrumentStore(
    (state) => state.setSeedAgeStampMode,
  );
  const setSeedInspectionAxis = useVolumeInstrumentStore(
    (state) => state.setSeedInspectionAxis,
  );
  const setSeedInspectionMode = useVolumeInstrumentStore(
    (state) => state.setSeedInspectionMode,
  );
  const setSeedInspectionPosition = useVolumeInstrumentStore(
    (state) => state.setSeedInspectionPosition,
  );
  const setSeedInverted = useVolumeInstrumentStore(
    (state) => state.setSeedInverted,
  );
  const setSeedValue = useVolumeInstrumentStore(
    (state) => state.setSeedValue,
  );
  const isStochastic = isVolumeSeedStochastic(
    seedPatternId,
    seedAgeStampMode,
  );
  const visiblePresets = showCurrentModeOnly
    ? VOLUME_SEED_PRESETS.filter(
        (preset) => preset.patternId === seedPatternId,
      )
    : VOLUME_SEED_PRESETS;
  const inspectionAxisSize =
    dimensions[axisDimensionKey(seedInspectionAxis)];
  const inspectionCell = Math.round(
    seedInspectionPosition * (inspectionAxisSize - 1),
  );

  useEffect(() => {
    beginSeedDesignerPreview();

    return () => {
      endSeedDesignerPreview();
    };
  }, [beginSeedDesignerPreview, endSeedDesignerPreview]);

  const handleApplyAndBack = () => {
    applySeed();
    onBack();
  };

  return (
    <PanelScreen>
      <PanelScreenHeader
        actions={(
          <CollapseSectionsButton
            sectionIds={['volume-seed-designer-presets']}
          />
        )}
        title="3D Seed Designer"
        onBack={onBack}
      />

      <PanelScreenContent
        className="seed-designer-content"
        ref={contentRef}
      >
        <PanelScreenInset className="seed-designer-editor">
          <ControlFieldRow
            label={(
              <VolumeControlLockLabel
                label="Mode"
                target="seedMode"
              />
            )}
          >
            <Select
              ariaLabel="3D seed designer mode"
              options={VOLUME_SEED_PATTERN_OPTIONS}
              value={seedPatternId}
              onChange={(value) => (
                selectSeedPattern(value as VolumeSeedPatternId)
              )}
            />
          </ControlFieldRow>

          {isStochastic && (
            <SeedValueControl
              actionIcon={<Dices size={18} strokeWidth={2.25} />}
              actionLabel="New volume seed value"
              value={seedValue}
              onChange={setSeedValue}
              onReroll={randomizeSeedValue}
            />
          )}

          <VolumeSeedParameterControls
            dimensions={dimensions}
            liveApply={false}
            parameters={seedParameters}
            patternId={seedPatternId}
            region={seedRegion}
          />

          <VolumeSeedRegionControls
            dimensions={dimensions}
            liveApply={false}
            region={seedRegion}
          />

          <Switch
            checked={seedInverted}
            label="Invert seed"
            onChange={setSeedInverted}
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
              ariaLabel="3D seed designer age stamp"
              options={SEED_AGE_STAMP_OPTIONS}
              value={seedAgeStampMode}
              onChange={(value) => (
                setSeedAgeStampMode(value as SeedAgeStampMode)
              )}
            />
          </ControlFieldRow>

          <VolumeSeedLineageStampControl hideWhenSingleLineage />

          <div className="seed-designer-actions">
            <Button
              icon={<Grid2x2Check size={14} strokeWidth={2.4} />}
              onClick={applySeed}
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

          <div
            aria-label="Volume seed inspection"
            className="volume-seed-inspection"
            role="group"
          >
            <ControlFieldRow label="Inspect">
              <Select
                ariaLabel="Volume seed inspection mode"
                options={INSPECTION_MODE_OPTIONS}
                value={seedInspectionMode}
                onChange={(value) => (
                  setSeedInspectionMode(
                    value as VolumeSeedInspectionMode,
                  )
                )}
              />
            </ControlFieldRow>

            {seedInspectionMode !== 'whole' && (
              <>
                <ControlFieldRow label="Axis">
                  <Select
                    ariaLabel="Volume seed inspection axis"
                    options={INSPECTION_AXIS_OPTIONS}
                    value={seedInspectionAxis}
                    onChange={(value) => (
                      setSeedInspectionAxis(
                        value as VolumeSeedInspectionAxis,
                      )
                    )}
                  />
                </ControlFieldRow>
                <ControlRow className="seed-parameter-row">
                  <span>
                    {seedInspectionMode === 'slice'
                      ? 'Slice'
                      : 'Cut Depth'}
                  </span>
                  <Slider
                    aria-label={
                      seedInspectionMode === 'slice'
                        ? 'Inspection slice'
                        : 'Inspection cut depth'
                    }
                    max={Math.max(0, inspectionAxisSize - 1)}
                    min={0}
                    value={inspectionCell}
                    valueInput={{
                      ariaLabel: 'Inspection position value',
                      onChange: (value) => (
                        setSeedInspectionPosition(
                          inspectionAxisSize <= 1
                            ? 0
                            : value / (inspectionAxisSize - 1),
                        )
                      ),
                    }}
                  />
                </ControlRow>
              </>
            )}
          </div>

          <div className="seed-designer-divider" />

          <VolumeSeedLockBehaviorControl />
        </PanelScreenInset>

        <CollapsibleSectionStack>
          <CollapsibleSection
            sectionId="volume-seed-designer-presets"
            title="Presets"
          >
            <VolumeSeedRegionControls
              dimensions={dimensions}
              liveApply={false}
              region={seedRegion}
              variant="compact"
            />

            <Switch
              checked={showCurrentModeOnly}
              label="Current mode only"
              onChange={setShowCurrentModeOnly}
            />

            <div
              aria-label="3D seed presets"
              className="seed-preset-list"
              role="group"
            >
              {visiblePresets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className="seed-preset-item"
                  onClick={() => selectSeedPresetPreview(preset)}
                >
                  <span>{preset.name}</span>
                  <span>
                    {getVolumeSeedPattern(preset.patternId).name}
                  </span>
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

function axisDimensionKey(axis: VolumeSeedInspectionAxis) {
  return axis === 'x'
    ? 'width'
    : axis === 'y'
      ? 'height'
      : 'depth';
}
