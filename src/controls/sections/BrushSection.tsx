import { Brush, Radius, Spline, Waves } from 'lucide-react';
import { BRUSH_TIP_OPTIONS } from '../../constants/brushOptions';
import { MAX_BRUSH_SIZE_CELLS } from '../../constants/defaults';
import type { BrushShape } from '../../simulation/brush/brushTypes';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlRow } from '../components/layout/ControlRow';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { BrushStampControls } from '../components/domain/brush/BrushStampControls';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/select/Select';
import { Slider } from '../components/ui/Slider';
import { Switch } from '../components/ui/Switch';
import { ToolbarSelect } from '../components/ui/select/ToolbarSelect';
import { ToolbarSliderPopover } from '../components/ui/ToolbarSliderPopover';
import './BrushSection.css';

export type BrushSectionProps = {
  onBrushDesignerOpen: () => void;
};

export function BrushSection({ onBrushDesignerOpen }: BrushSectionProps) {
  const brushEnabled = useInstrumentStore((state) => state.brushEnabled);
  const brushApplicationMode = useInstrumentStore((state) => state.brushApplicationMode);
  const brushShape = useInstrumentStore((state) => state.brushShape);
  const previewVisible = useInstrumentStore((state) => state.previewVisible);
  const brushSize = useInstrumentStore((state) => state.brushSize);
  const brushSizeOverride = useInstrumentStore((state) => state.brushSizeOverride);
  const setBrushApplicationMode = useInstrumentStore((state) => state.setBrushApplicationMode);
  const setBrushShape = useInstrumentStore((state) => state.setBrushShape);
  const setPreviewVisible = useInstrumentStore((state) => state.setPreviewVisible);
  const toggleBrush = useInstrumentStore((state) => state.toggleBrush);
  const setBrushSize = useInstrumentStore((state) => state.setBrushSize);
  const activateProceduralBrush = useInstrumentStore((state) => state.useCustomBrush);

  const handleTipChange = (nextTip: BrushShape) => {
    if (nextTip === 'custom') {
      activateProceduralBrush();
      return;
    }

    setBrushShape(nextTip);
  };

  return (
    <CollapsibleSection
      controls={[
        {
          id: 'brush-tip',
          visibility: 'collapsed',
          content: (
            <ToolbarSelect
              ariaLabel="Brush tip"
              maxWidth={72}
              options={BRUSH_TIP_OPTIONS}
              value={brushShape}
              onChange={(nextTip) => handleTipChange(nextTip as BrushShape)}
            />
          ),
        },
        {
          icon: Brush,
          label: 'Enable brush',
          pressed: brushEnabled,
          pressedLabel: 'Disable brush',
          visibility: 'collapsed',
          onToggle: () => toggleBrush(),
        },
        {
          id: 'brush-size',
          visibility: 'collapsed',
          content: (
            <ToolbarSliderPopover
              ariaValueText={`${brushSize} cells`}
              icon={Radius}
              label={`Adjust brush size, ${brushSize} cells`}
              max={MAX_BRUSH_SIZE_CELLS}
              min={1}
              output={`${brushSize} cells`}
              popoverLabel="Brush size"
              value={brushSize}
              onChange={setBrushSize}
            />
          ),
        },
        {
          icon: Spline,
          label: 'Use continuous brush application',
          pressed: brushApplicationMode === 'continuous',
          pressedIcon: Waves,
          pressedLabel: 'Use stroke brush application',
          visibility: 'collapsed',
          onToggle: () => setBrushApplicationMode(
            brushApplicationMode === 'continuous'
              ? 'stroke'
              : 'continuous',
          ),
        },
      ]}
      sectionId="brush"
      titleContextAction={{
        label: 'Open brush designer',
        onClick: onBrushDesignerOpen,
      }}
      title="Brush"
    >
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

      <BrushStampControls />

      <div className="brush-tip-row">
        <ControlFieldRow label="Tip">
          <Select
            ariaLabel="Brush tip"
            value={brushShape}
            options={BRUSH_TIP_OPTIONS}
            onChange={(nextTip) => handleTipChange(nextTip as BrushShape)}
          />
        </ControlFieldRow>

        <Button onClick={onBrushDesignerOpen}>
          Designer
        </Button>
      </div>
    </CollapsibleSection>
  );
}
