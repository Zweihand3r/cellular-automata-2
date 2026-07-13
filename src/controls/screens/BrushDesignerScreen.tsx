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
  SEED_PATTERNS,
} from '../../simulation/seeding/seedPatterns';
import type {
  SeedParameter,
  SeedParameterValues,
} from '../../simulation/seeding/seedTypes';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { Button } from '../components/Button';
import { Checkbox } from '../components/Checkbox';
import { ScreenBackButton } from '../components/ScreenBackButton';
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
    <div className="brush-designer-screen overlay-scrollbar-host">
      <div className="brush-designer-header">
        <div className="panel-screen-heading">
          <ScreenBackButton onBack={onBack} />
          <div className="panel-screen-title">
            <span>Brush Designer</span>
          </div>
        </div>
      </div>

      <div
        className="brush-designer-content"
        ref={contentRef}
      >
        <div className="brush-designer-editor">
          <Checkbox
            checked={brushEnabled}
            label="Brush mode"
            onChange={() => toggleBrush()}
          />

          <Checkbox
            checked={previewVisible}
            label="Show preview"
            onChange={setPreviewVisible}
          />

          <label className="select-row">
            <span>Shape</span>
            <select
              className="visual-select"
              value={brushShape}
              onChange={(event) => handleShapeChange(event.currentTarget.value as BrushShape)}
            >
              <option value="square">Square</option>
              <option value="diamond">Diamond</option>
              <option value="circle">Circle</option>
              <option value="custom">Custom</option>
            </select>
          </label>

          <label className="select-row">
            <span>Application</span>
            <select
              className="visual-select"
              value={brushApplicationMode}
              onChange={(event) =>
                setBrushApplicationMode(event.currentTarget.value as typeof brushApplicationMode)
              }
            >
              <option value="stroke">Stroke</option>
              <option value="continuous">Continuous</option>
            </select>
          </label>

          <label className="control-row">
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
          </label>

          <div className="brush-designer-divider" />

          <BrushMaskPreview mask={previewMask} />

          {isCustomBrush && (
            <>
              <label className="select-row">
                <span>Mode</span>
                <select
                  className="visual-select"
                  value={customBrushPatternId}
                  onChange={(event) =>
                    selectCustomBrushPattern(
                      event.currentTarget.value as typeof customBrushPatternId,
                    )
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
                      value={customBrushSeedValue}
                      onChange={(event) => setCustomBrushSeedValue(event.currentTarget.value)}
                    />
                  </label>
                  <Button
                    aria-label="Reroll custom brush seed"
                    icon={<RefreshCcw size={18} strokeWidth={2.25} />}
                    onClick={rerollCustomBrush}
                  />
                </div>
              )}

              <BrushParameterControls
                brushSize={brushSize}
                parameters={customBrushParameters}
                patternId={customBrushPatternId}
              />
            </>
          )}
        </div>
      </div>
      {scrollbar}
    </div>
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
  const controls = getVisibleBrushParameters(
    patternId,
    parameters,
    getBrushParameters(patternId, brushSize),
  );

  return (
    <div className="seed-parameter-controls is-full">
      {controls.map((control) => {
        const value = parameters[control.id] ?? control.defaultValue;

        if (control.type === 'select') {
          return (
            <label key={control.id} className="select-row">
              <span>{control.label}</span>
              <select
                className="visual-select"
                value={String(value)}
                onChange={(event) =>
                  setCustomBrushParameter(control.id, event.currentTarget.value)
                }
              >
                {control.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          );
        }

        return (
          <label key={control.id} className="control-row">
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
          </label>
        );
      })}
    </div>
  );
}

function getVisibleBrushParameters(
  patternId: typeof SEED_PATTERNS[number]['id'],
  parameters: SeedParameterValues,
  controls: SeedParameter[],
) {
  if (patternId !== 'lines') {
    return controls;
  }

  const direction = String(parameters.direction ?? 'vertical');
  const visibleIds =
    direction === 'wrapped'
      ? new Set(['direction', 'lineLength', 'gap', 'thickness'])
      : new Set(['direction', 'spacing', 'thickness', 'offset']);

  return controls.filter((control) => visibleIds.has(control.id));
}
