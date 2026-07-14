import { Grid3x3, Repeat2 } from 'lucide-react';
import { MINIMUM_GRID_CELLS } from '../../constants/defaults';
import { CELL_SIZE_OPTIONS } from '../../constants/options';
import type { GridResolutionMode } from '../../simulation/engine/engineTypes';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { Checkbox } from '../components/Checkbox';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { NumericInput } from '../components/NumericInput';
import { Select } from '../components/Select';
import { Slider } from '../components/Slider';

export function GridSection() {
  const cellSize = useInstrumentStore((state) => state.cellSize);
  const gridResolutionMode = useInstrumentStore((state) => state.gridResolutionMode);
  const manualGridColumns = useInstrumentStore((state) => state.manualGridColumns);
  const manualGridRows = useInstrumentStore((state) => state.manualGridRows);
  const wrapGrid = useInstrumentStore((state) => state.wrapGrid);
  const viewportZoom = useInstrumentStore((state) => state.viewportZoom);
  const gridMetrics = useInstrumentStore((state) => state.gridMetrics);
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
  const manualResolutionDisabled = gridResolutionMode !== 'manual';
  const autoModeLabel = gridResolutionMode === 'auto-odd'
    ? 'odd'
    : gridResolutionMode === 'auto-even'
      ? 'even'
      : '';

  return (
    <CollapsibleSection
      buttons={[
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
        <Slider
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
        {gridResolutionMode === 'manual'
          ? ` / max ${autoColumns} x ${autoRows}`
          : ` / auto ${autoModeLabel}`}
      </div>
      <div className="select-row">
        <span>Size mode</span>
        <Select
          ariaLabel="Grid size mode"
          value={gridResolutionMode}
          options={[
            { value: 'manual', label: 'Manual' },
            { value: 'auto-odd', label: 'Auto odd' },
            { value: 'auto-even', label: 'Auto even' },
          ]}
          onChange={(nextMode) => setGridResolutionMode(nextMode as GridResolutionMode)}
        />
      </div>
      <div className="control-row grid-dimension-row">
        <span>Columns</span>
        <NumericInput
          aria-label="Columns"
          min={MINIMUM_GRID_CELLS}
          max={autoColumns}
          value={Math.min(autoColumns, manualGridColumns)}
          disabled={manualResolutionDisabled}
          onChange={setManualGridColumns}
        />
      </div>
      <div className="control-row grid-dimension-row">
        <span>Rows</span>
        <NumericInput
          aria-label="Rows"
          min={MINIMUM_GRID_CELLS}
          max={autoRows}
          value={Math.min(autoRows, manualGridRows)}
          disabled={manualResolutionDisabled}
          onChange={setManualGridRows}
        />
      </div>
      <label className="control-row">
        <span>Zoom</span>
        <Slider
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
    </CollapsibleSection>
  );
}
