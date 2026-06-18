import { Brush } from 'lucide-react';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { Checkbox } from '../components/Checkbox';
import { SectionHeading } from '../components/SectionHeading';

export function DrawSection() {
  const brushEnabled = useInstrumentStore((state) => state.brushEnabled);
  const brushApplicationMode = useInstrumentStore((state) => state.brushApplicationMode);
  const brushShape = useInstrumentStore((state) => state.brushShape);
  const previewVisible = useInstrumentStore((state) => state.previewVisible);
  const brushSize = useInstrumentStore((state) => state.brushSize);
  const setBrushApplicationMode = useInstrumentStore((state) => state.setBrushApplicationMode);
  const setBrushShape = useInstrumentStore((state) => state.setBrushShape);
  const setPreviewVisible = useInstrumentStore((state) => state.setPreviewVisible);
  const toggleBrush = useInstrumentStore((state) => state.toggleBrush);
  const setBrushSize = useInstrumentStore((state) => state.setBrushSize);

  return (
    <div className="control-group">
      <SectionHeading icon={Brush}>Draw</SectionHeading>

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
          onChange={(event) => setBrushShape(event.currentTarget.value as typeof brushShape)}
        >
          <option value="square">Square</option>
          <option value="diamond">Diamond</option>
          <option value="circle">Circle</option>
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
        <input
          type="range"
          min="1"
          max="41"
          step="1"
          value={brushSize}
          onChange={(event) => setBrushSize(Number(event.currentTarget.value))}
        />
        <output>{brushSize} cells</output>
      </label>
    </div>
  );
}
