import { Brush, Eye, EyeOff, Settings2 } from 'lucide-react';
import { MAX_BRUSH_SIZE_CELLS } from '../../constants/defaults';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { Button } from '../components/Button';
import { Checkbox } from '../components/Checkbox';
import { CollapsibleSection } from '../components/CollapsibleSection';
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
      buttons={[
        {
          icon: Settings2,
          label: 'Open brush designer',
          onClick: onBrushDesignerOpen,
        },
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
      icon={Brush}
      sectionId="draw"
      title="Draw"
    >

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

      <div className="draw-shape-row">
        <label className="select-row">
          <span>Shape</span>
          <select
            className="visual-select"
            value={brushShape}
            onChange={(event) => handleShapeChange(event.currentTarget.value as typeof brushShape)}
          >
            <option value="square">Square</option>
            <option value="diamond">Diamond</option>
            <option value="circle">Circle</option>
            <option value="custom">Custom</option>
          </select>
        </label>

        {brushShape === 'custom' && (
          <Button onClick={onBrushDesignerOpen}>
            Customize
          </Button>
        )}
      </div>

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
        <input
          type="range"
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

    </CollapsibleSection>
  );
}
