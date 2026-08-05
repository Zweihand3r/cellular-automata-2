import { Brush, Eye, EyeOff } from 'lucide-react';
import { MAX_BRUSH_SIZE_CELLS } from '../../constants/defaults';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { Button } from '../components/ui/Button';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlRow } from '../components/layout/ControlRow';
import { Switch } from '../components/ui/Switch';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { Select } from '../components/ui/Select';
import { Slider } from '../components/ui/Slider';
import './DrawSection.css';

export type DrawSectionProps = {
  onBrushDesignerOpen: () => void;
};

export function DrawSection({ onBrushDesignerOpen }: DrawSectionProps) {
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
  const activateCustomBrush = useInstrumentStore((state) => state.useCustomBrush);

  const handleShapeChange = (nextShape: typeof brushShape) => {
    if (nextShape === 'custom') {
      activateCustomBrush();
      onBrushDesignerOpen();
      return;
    }

    setBrushShape(nextShape);
  };

  return (
    <CollapsibleSection
      controls={[
        {
          icon: Brush,
          label: 'Enable brush',
          pressed: brushEnabled,
          pressedLabel: 'Disable brush',
          onToggle: () => toggleBrush(),
        },
        {
          icon: EyeOff,
          label: 'Show brush preview',
          pressed: previewVisible,
          pressedIcon: Eye,
          pressedLabel: 'Hide brush preview',
          onToggle: () => setPreviewVisible(!previewVisible),
        },
      ]}
      sectionId="draw"
      titleContextAction={{
        label: 'Open brush designer',
        onClick: onBrushDesignerOpen,
      }}
      title="Draw"
    >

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

      <div className="draw-shape-row">
        <ControlFieldRow label="Shape">
          <Select
            ariaLabel="Brush shape"
            value={brushShape}
            options={[
              { value: 'square', label: 'Square' },
              { value: 'diamond', label: 'Diamond' },
              { value: 'circle', label: 'Circle' },
              { value: 'custom', label: 'Custom' },
            ]}
            onChange={(nextShape) => handleShapeChange(nextShape as typeof brushShape)}
          />
        </ControlFieldRow>

        {brushShape === 'custom' && (
          <Button onClick={onBrushDesignerOpen}>
            Customize
          </Button>
        )}
      </div>

      <ControlFieldRow label="Application">
        <Select
          ariaLabel="Brush application mode"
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

    </CollapsibleSection>
  );
}
