import { Plus, RefreshCcw } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import { BRUSH_TIP_OPTIONS } from '../../constants/brushOptions';
import { MAX_BRUSH_SIZE_CELLS } from '../../constants/defaults';
import { MAX_LINEAGES } from '../../constants/lineages';
import {
  createBrushMask,
  createPrimitiveBrushMask,
  getBrushParameters,
} from '../../simulation/brush/brushMasks';
import type {
  BrushMaskData,
  BrushPrimitiveShape,
  BrushShape,
} from '../../simulation/brush/brushTypes';
import {
  getSeedPattern,
  getVisibleSeedParameters,
  SEED_PATTERNS,
} from '../../simulation/seeding/seedPatterns';
import type {
  SeedParameterValues,
} from '../../simulation/seeding/seedTypes';
import {
  selectLineageMode,
  useInstrumentStore,
} from '../../state/useInstrumentStore';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlRow } from '../components/layout/ControlRow';
import { BrushStampControls } from '../components/domain/brush/BrushStampControls';
import { SeedParameterControls } from '../components/domain/seeding/SeedParameterControls';
import { Switch } from '../components/ui/Switch';
import { PanelScreenHeader } from '../components/layout/PanelScreenHeader';
import {
  PanelScreen,
  PanelScreenContent,
  PanelScreenInset,
} from '../components/layout/PanelScreen';
import { Select } from '../components/ui/select/Select';
import { SeedValueControl } from '../components/domain/seeding/SeedValueControl';
import { Slider } from '../components/ui/Slider';
import { Button } from '../components/ui/Button';
import { ColorSwatchButton } from '../components/ui/color-picker/ColorSwatches';
import { usePanelScreenScroll } from '../hooks/usePanelScreenScroll';
import './BrushDesignerScreen.css';

type BrushDesignerScreenProps = {
  onBack: () => void;
};

export function BrushDesignerScreen({ onBack }: BrushDesignerScreenProps) {
  const { contentRef, scrollbar } = usePanelScreenScroll({
    screen: 'brush-designer',
  });
  const brushEnabled = useInstrumentStore((state) => state.brushEnabled);
  const brushApplicationMode = useInstrumentStore((state) => state.brushApplicationMode);
  const brushShape = useInstrumentStore((state) => state.brushShape);
  const brushSize = useInstrumentStore((state) => state.brushSize);
  const brushSizeOverride = useInstrumentStore((state) => state.brushSizeOverride);
  const customBrushPatternId = useInstrumentStore((state) => state.customBrushPatternId);
  const customBrushParameters = useInstrumentStore((state) => state.customBrushParameters);
  const customBrushSeedValue = useInstrumentStore((state) => state.customBrushSeedValue);
  const previewVisible = useInstrumentStore((state) => state.previewVisible);
  const rerollCustomBrush = useInstrumentStore((state) => state.rerollCustomBrush);
  const selectCustomBrushPattern = useInstrumentStore((state) => state.selectCustomBrushPattern);
  const setBrushApplicationMode = useInstrumentStore((state) => state.setBrushApplicationMode);
  const setBrushShape = useInstrumentStore((state) => state.setBrushShape);
  const setBrushSize = useInstrumentStore((state) => state.setBrushSize);
  const setCustomBrushSeedValue = useInstrumentStore((state) => state.setCustomBrushSeedValue);
  const setPreviewVisible = useInstrumentStore((state) => state.setPreviewVisible);
  const toggleBrush = useInstrumentStore((state) => state.toggleBrush);
  const activateProceduralBrush = useInstrumentStore((state) => state.useCustomBrush);
  const pattern = getSeedPattern(customBrushPatternId);
  const customBrushMask = useMemo(
    () =>
      createBrushMask(
        {
          patternId: customBrushPatternId,
          parameters: customBrushParameters,
          seedValue: customBrushSeedValue,
        },
        brushSize,
      ),
    [brushSize, customBrushParameters, customBrushPatternId, customBrushSeedValue],
  );
  const isProceduralBrush = brushShape === 'custom';
  const previewMask = useMemo(
    () =>
      isProceduralBrush
        ? customBrushMask
        : createPrimitiveBrushMask(brushShape as BrushPrimitiveShape, brushSize),
    [brushShape, brushSize, customBrushMask, isProceduralBrush],
  );

  const handleTipChange = (nextTip: BrushShape) => {
    if (nextTip === 'custom') {
      activateProceduralBrush();
      return;
    }

    setBrushShape(nextTip);
  };

  return (
    <PanelScreen>
      <PanelScreenHeader
        title="Brush Designer"
        onBack={onBack}
      />

      <PanelScreenInset className="brush-designer-preview-frame">
        <BrushMaskPreview mask={previewMask} />
      </PanelScreenInset>

      <PanelScreenContent
        inset
        ref={contentRef}
      >
        <div className="brush-designer-editor">
          <Switch
            checked={brushEnabled}
            label="Enabled"
            onChange={() => toggleBrush()}
          />

          <Switch
            checked={previewVisible}
            label="Show brush cursor"
            onChange={setPreviewVisible}
          />

          <Switch
            checked={brushApplicationMode === 'continuous'}
            label="Continuous application"
            onChange={(continuous) => setBrushApplicationMode(
              continuous ? 'continuous' : 'stroke',
            )}
          />

          <ControlRow as="label">
            <span>Size</span>
            <Slider
              min="1"
              max={MAX_BRUSH_SIZE_CELLS}
              step="1"
              value={brushSize}
              onChange={(event) => setBrushSize(Number(event.currentTarget.value))}
            />
            <output>
              {brushSize} cells
              {brushSizeOverride !== null ? ` (${brushSizeOverride} override)` : ''}
            </output>
          </ControlRow>

          <BrushStampControls showShadingShortcut />

          <BrushLineageControl />

          <div className="brush-designer-divider" />

          <ControlFieldRow label="Tip">
            <Select
              ariaLabel="Brush designer tip"
              value={brushShape}
              options={BRUSH_TIP_OPTIONS}
              onChange={(nextTip) => handleTipChange(nextTip as BrushShape)}
            />
          </ControlFieldRow>

          {isProceduralBrush && (
            <>
              <ControlFieldRow label="Generator">
                <Select
                  ariaLabel="Procedural brush generator"
                  value={customBrushPatternId}
                  options={SEED_PATTERNS.map((seedPattern) => ({
                    value: seedPattern.id,
                    label: seedPattern.name,
                  }))}
                  onChange={(nextPatternId) =>
                    selectCustomBrushPattern(nextPatternId as typeof customBrushPatternId)
                  }
                />
              </ControlFieldRow>

              {pattern.stochastic && (
                <SeedValueControl
                  actionIcon={<RefreshCcw size={18} strokeWidth={2.25} />}
                  actionLabel="Reroll procedural brush seed"
                  value={customBrushSeedValue}
                  onChange={setCustomBrushSeedValue}
                  onReroll={rerollCustomBrush}
                />
              )}

              <BrushParameterControls
                brushSize={brushSize}
                parameters={customBrushParameters}
                patternId={customBrushPatternId}
              />
            </>
          )}
        </div>
      </PanelScreenContent>
      {scrollbar}
    </PanelScreen>
  );
}

function BrushLineageControl() {
  const lineageMode = useInstrumentStore(selectLineageMode);
  const lineages = useInstrumentStore((state) => state.lineages);
  const selectedLineageId = useInstrumentStore((state) => state.selectedLineageId);
  const createLineage = useInstrumentStore((state) => state.createLineage);
  const selectLineage = useInstrumentStore((state) => state.selectLineage);
  const useEditableLineages = useInstrumentStore((state) => state.useEditableLineages);

  if (lineageMode === 'hue-saturation') {
    return (
      <ControlFieldRow label="Lineage">
        <Button
          className="brush-lineage-editable-button"
          title="Convert image colors to editable lineages"
          onClick={useEditableLineages}
        >
          Use editable
        </Button>
      </ControlFieldRow>
    );
  }

  const canCreateLineage = lineages.length < MAX_LINEAGES;
  const addLabel = lineageMode === 'disabled' ? 'Enable lineages' : 'Add lineage';

  return (
    <ControlFieldRow label="Lineage">
      <div
        aria-label="Select brush lineage"
        className="brush-lineage-swatches"
        role="group"
      >
        {lineages.map((lineage) => {
          const isSelected = lineage.id === selectedLineageId;

          return (
            <ColorSwatchButton
              key={lineage.id}
              aria-label={`Select ${lineage.label}`}
              aria-pressed={isSelected}
              className={isSelected ? 'is-selected' : undefined}
              color={lineage.color}
              title={lineage.label}
              onClick={() => selectLineage(lineage.id)}
            />
          );
        })}
        {canCreateLineage && (
          <Button
            aria-label={addLabel}
            className="brush-lineage-add-button"
            icon={<Plus aria-hidden="true" size={15} strokeWidth={2.4} />}
            title={addLabel}
            onClick={createLineage}
          />
        )}
      </div>
    </ControlFieldRow>
  );
}

type BrushMaskPreviewProps = {
  mask: BrushMaskData;
};

function BrushMaskPreview({ mask }: BrushMaskPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const context = canvas.getContext('2d');

    if (!context) {
      return;
    }

    const imageData = context.createImageData(mask.width, mask.height);

    for (let displayY = 0; displayY < mask.height; displayY += 1) {
      const sourceY = mask.height - 1 - displayY;

      for (let x = 0; x < mask.width; x += 1) {
        const sourceIndex = sourceY * mask.width + x;
        const targetIndex = (displayY * mask.width + x) * 4;
        const active = mask.data[sourceIndex] > 0;
        const value = active ? 242 : 16;

        imageData.data[targetIndex] = value;
        imageData.data[targetIndex + 1] = value;
        imageData.data[targetIndex + 2] = value;
        imageData.data[targetIndex + 3] = 255;
      }
    }

    context.putImageData(imageData, 0, 0);
  }, [mask]);

  return (
    <div
      aria-label="Brush mask preview"
      className="brush-mask-preview"
      role="img"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        width={mask.width}
        height={mask.height}
      />
    </div>
  );
}

type BrushParameterControlsProps = {
  brushSize: number;
  parameters: SeedParameterValues;
  patternId: typeof SEED_PATTERNS[number]['id'];
};

function BrushParameterControls({
  brushSize,
  parameters,
  patternId,
}: BrushParameterControlsProps) {
  const setCustomBrushParameter = useInstrumentStore((state) => state.setCustomBrushParameter);
  const controls = getVisibleSeedParameters(
    patternId,
    parameters,
    getBrushParameters(patternId, brushSize),
  );

  return (
    <SeedParameterControls
      controls={controls}
      parameters={parameters}
      onParameterChange={setCustomBrushParameter}
    />
  );
}
