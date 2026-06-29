import { Contrast, Grid2x2X, Grid3x3, Repeat2 } from 'lucide-react';
import { CELL_SIZE_OPTIONS } from '../../constants/options';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { Checkbox } from '../components/Checkbox';
import { CollapsibleSection } from '../components/CollapsibleSection';

export function GridSection() {
  const cellSize = useInstrumentStore((state) => state.cellSize);
  const wrapGrid = useInstrumentStore((state) => state.wrapGrid);
  const viewportZoom = useInstrumentStore((state) => state.viewportZoom);
  const gridMetrics = useInstrumentStore((state) => state.gridMetrics);
  const clearCanvas = useInstrumentStore((state) => state.clearCanvas);
  const invertCanvas = useInstrumentStore((state) => state.invertCanvas);
  const setCellSize = useInstrumentStore((state) => state.setCellSize);
  const setViewportZoom = useInstrumentStore((state) => state.setViewportZoom);
  const setWrapGrid = useInstrumentStore((state) => state.setWrapGrid);

  return (
    <CollapsibleSection
      buttons={[
        {
          icon: Grid2x2X,
          label: 'Clear grid',
          onClick: clearCanvas,
        },
        {
          icon: Contrast,
          label: 'Invert grid',
          onClick: invertCanvas,
        },
        {
          icon: Repeat2,
          label: 'Enable wrap grid',
          pressed: wrapGrid,
          pressedLabel: 'Disable wrap grid',
          onToggle: () => setWrapGrid(!wrapGrid),
        },
      ]}
      icon={Grid3x3}
      sectionId="grid"
      title="Grid"
    >
      <label className="control-row">
        <span>Cell size</span>
        <input
          type="range"
          min="0"
          max={CELL_SIZE_OPTIONS.length - 1}
          step="1"
          value={CELL_SIZE_OPTIONS.indexOf(cellSize)}
          onChange={(event) => {
            setCellSize(CELL_SIZE_OPTIONS[Number(event.currentTarget.value)]);
          }}
        />
        <output>{cellSize}px</output>
      </label>
      <div className="grid-readout" aria-label="Current grid dimensions">
        {gridMetrics.columns} x {gridMetrics.rows} cells
      </div>
      <label className="control-row">
        <span>Zoom</span>
        <input
          type="range"
          min="1"
          max="24"
          step="0.1"
          value={viewportZoom}
          onChange={(event) => setViewportZoom(Number(event.currentTarget.value))}
        />
        <output>{viewportZoom.toFixed(1)}x</output>
      </label>
      <Checkbox
        checked={wrapGrid}
        label="Wrap grid"
        onChange={setWrapGrid}
      />
      <div className="grid-actions">
        <button type="button" className="secondary-action" onClick={clearCanvas}>
          <Grid2x2X size={14} strokeWidth={2.4} />
          Clear
        </button>
        <button type="button" className="secondary-action" onClick={invertCanvas}>
          <Contrast size={14} strokeWidth={2.4} />
          Invert
        </button>
      </div>
    </CollapsibleSection>
  );
}
