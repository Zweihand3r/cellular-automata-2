import { RefreshCcw } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import { MAX_BRUSH_SIZE_CELLS } from '../../constants/defaults';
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
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { ControlFieldRow } from '../components/ControlFieldRow';
import { ControlRow } from '../components/ControlRow';
import { Switch } from '../components/Switch';
import { PanelScreenHeader } from '../components/PanelScreenHeader';
import { PanelScreen, PanelScreenContent } from '../components/PanelScreen';
import { Select } from '../components/Select';
import { SeedValueControl } from '../components/SeedValueControl';
import { Slider } from '../components/Slider';
import { useClosedPanelScrollMemory } from '../hooks/useClosedPanelScrollMemory';
import { useOverlayScrollbar } from '../hooks/useOverlayScrollbar';
import './BrushDesignerScreen.css';

type BrushDesignerScreenProps = {
  onBack: () => void;
};

export function BrushDesignerScreen({ onBack }: BrushDesignerScreenProps) {
  const scrollMemoryRef = useClosedPanelScrollMemory('brush-designer');
  const { scrollbar, setScrollElement: contentRef } =
    useOverlayScrollbar<HTMLDivElement>(scrollMemoryRef);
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
  const activateCustomBrush = useInstrumentStore((state) => state.useCustomBrush);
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
  const isCustomBrush = brushShape === 'custom';
  const previewMask = useMemo(
    () =>
      isCustomBrush
        ? customBrushMask
        : createPrimitiveBrushMask(brushShape as BrushPrimitiveShape, brushSize),
    [brushShape, brushSize, customBrushMask, isCustomBrush],
  );

  const handleShapeChange = (nextShape: BrushShape) => {
    if (nextShape === 'custom') {
      activateCustomBrush();
      return;
    }

    setBrushShape(nextShape);
  };

  return (
    <PanelScreen>
      <PanelScreenHeader
        title="Brush Designer"
        onBack={onBack}
      />

      <PanelScreenContent
        className="brush-designer-content"
        ref={contentRef}
      >
        <div className="brush-designer-editor">
          <Switch
            checked={brushEnabled}
            label="Brush mode"
            onChange={() => toggleBrush()}
          />

          <Switch
            checked={previewVisible}
            label="Show preview"
            onChange={setPreviewVisible}
          />

          <ControlFieldRow label="Shape">
            <Select
              ariaLabel="Brush designer shape"
              value={brushShape}
              options={[
                { value: 'square', label: 'Square' },
                { value: 'diamond', label: 'Diamond' },
                { value: 'circle', label: 'Circle' },
                { value: 'custom', label: 'Custom' },
              ]}
              onChange={(nextShape) => handleShapeChange(nextShape as BrushShape)}
            />
          </ControlFieldRow>

          <ControlFieldRow label="Application">
            <Select
              ariaLabel="Brush designer application mode"
              value={brushApplicationMode}
              options={[
                { value: 'stroke', label: 'Stroke' },
                { value: 'continuous', label: 'Continuous' },
              ]}
              onChange={(nextMode) =>
                setBrushApplicationMode(nextMode as typeof brushApplicationMode)
              }
            />
          </ControlFieldRow>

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

          <div className="brush-designer-divider" />

          <BrushMaskPreview mask={previewMask} />

          {isCustomBrush && (
            <>
              <ControlFieldRow label="Mode">
                <Select
                  ariaLabel="Custom brush mode"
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
                  actionLabel="Reroll custom brush seed"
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
    <canvas
      ref={canvasRef}
      className="brush-mask-preview"
      width={mask.width}
      height={mask.height}
      aria-label="Custom brush mask preview"
    />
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
    <div className="seed-parameter-controls">
      {controls.map((control) => {
        const value = parameters[control.id] ?? control.defaultValue;

        if (control.type === 'select') {
          return (
            <ControlFieldRow key={control.id} label={control.label}>
              <Select
                ariaLabel={control.label}
                value={String(value)}
                options={control.options.map((option) => ({
                  value: option.value,
                  label: option.label,
                }))}
                onChange={(nextValue) => setCustomBrushParameter(control.id, nextValue)}
              />
            </ControlFieldRow>
          );
        }

        return (
          <ControlRow key={control.id} as="label">
            <span>{control.label}</span>
            <Slider
              min={control.min}
              max={control.max}
              step={control.step ?? 1}
              value={Number(value)}
              onChange={(event) =>
                setCustomBrushParameter(control.id, Number(event.currentTarget.value))
              }
            />
            <output>
              {value}
              {control.unit ?? ''}
            </output>
          </ControlRow>
        );
      })}
    </div>
  );
}
