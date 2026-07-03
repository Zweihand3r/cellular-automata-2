import { Contrast, Grid2x2X, Grid3x3, Repeat2 } from 'lucide-react';
import { MINIMUM_GRID_CELLS } from '../../constants/defaults';
import { CELL_SIZE_OPTIONS } from '../../constants/options';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { Button } from '../components/Button';
import { Checkbox } from '../components/Checkbox';
import { CollapsibleSection } from '../components/CollapsibleSection';

export function GridSection() {
  const cellSize = useInstrumentStore((state) => state.cellSize);
  const gridResolutionMode = useInstrumentStore((state) => state.gridResolutionMode);
  const manualGridColumns = useInstrumentStore((state) => state.manualGridColumns);
  const manualGridRows = useInstrumentStore((state) => state.manualGridRows);
  const wrapGrid = useInstrumentStore((state) => state.wrapGrid);
  const viewportZoom = useInstrumentStore((state) => state.viewportZoom);
  const gridMetrics = useInstrumentStore((state) => state.gridMetrics);
  const clearCanvas = useInstrumentStore((state) => state.clearCanvas);
  const invertCanvas = useInstrumentStore((state) => state.invertCanvas);
  const setCellSize = useInstrumentStore((state) => state.setCellSize);
  const setGridResolutionMode = useInstrumentStore((state) => state.setGridResolutionMode);
  const setManualGridColumns = useInstrumentStore((state) => state.setManualGridColumns);
  const setManualGridRows = useInstrumentStore((state) => state.setManualGridRows);
  const setViewportZoom = useInstrumentStore((state) => state.setViewportZoom);
  const setWrapGrid = useInstrumentStore((state) => state.setWrapGrid);
  const autoColumns = Math.max(
    MINIMUM_GRID_CELLS,
    gridMetrics.autoColumns || gridMetrics.columns || MINIMUM_GRID_CELLS,
  );
  const autoRows = Math.max(
    MINIMUM_GRID_CELLS,
    gridMetrics.autoRows || gridMetrics.rows || MINIMUM_GRID_CELLS,
  );
  const manualResolutionDisabled = gridResolutionMode === 'auto';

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
        {gridResolutionMode === 'manual' ? ` / max ${autoColumns} x ${autoRows}` : ''}
      </div>
      <Checkbox
        checked={gridResolutionMode === 'auto'}
        label="Auto fill"
        onChange={(checked) => setGridResolutionMode(checked ? 'auto' : 'manual')}
      />
      <label className="control-row">
        <span>Columns</span>
        <input
          type="range"
          min={MINIMUM_GRID_CELLS}
          max={autoColumns}
          step="1"
          value={Math.min(autoColumns, manualGridColumns)}
          disabled={manualResolutionDisabled}
          onChange={(event) => setManualGridColumns(Number(event.currentTarget.value))}
        />
        <input
          className="grid-number-input"
          type="number"
          min={MINIMUM_GRID_CELLS}
          max={autoColumns}
          step="1"
          value={Math.min(autoColumns, manualGridColumns)}
          disabled={manualResolutionDisabled}
          onChange={(event) => setManualGridColumns(Number(event.currentTarget.value))}
        />
      </label>
      <label className="control-row">
        <span>Rows</span>
        <input
          type="range"
          min={MINIMUM_GRID_CELLS}
          max={autoRows}
          step="1"
          value={Math.min(autoRows, manualGridRows)}
          disabled={manualResolutionDisabled}
          onChange={(event) => setManualGridRows(Number(event.currentTarget.value))}
        />
        <input
          className="grid-number-input"
          type="number"
          min={MINIMUM_GRID_CELLS}
          max={autoRows}
          step="1"
          value={Math.min(autoRows, manualGridRows)}
          disabled={manualResolutionDisabled}
          onChange={(event) => setManualGridRows(Number(event.currentTarget.value))}
        />
      </label>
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
        <Button
          icon={<Grid2x2X size={14} strokeWidth={2.4} />}
          onClick={clearCanvas}
        >
          Clear
        </Button>
        <Button
          icon={<Contrast size={14} strokeWidth={2.4} />}
          onClick={invertCanvas}
        >
          Invert
        </Button>
      </div>
    </CollapsibleSection>
  );
}
