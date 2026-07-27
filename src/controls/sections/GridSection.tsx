import { Repeat2, X } from 'lucide-react';
import { MINIMUM_GRID_CELLS } from '../../constants/defaults';
import type { GridResolutionMode } from '../../simulation/engine/engineTypes';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { CellSizeControl } from '../components/domain/grid/CellSizeControl';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlRow } from '../components/layout/ControlRow';
import { Switch } from '../components/ui/Switch';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { NumericInput } from '../components/ui/NumericInput';
import { Select } from '../components/ui/Select';
import { Slider } from '../components/ui/Slider';
import './GridSection.css';

export function GridSection() {
  const gridResolutionMode = useInstrumentStore((state) => state.gridResolutionMode);
  const manualGridColumns = useInstrumentStore((state) => state.manualGridColumns);
  const manualGridRows = useInstrumentStore((state) => state.manualGridRows);
  const wrapGrid = useInstrumentStore((state) => state.wrapGrid);
  const viewportZoom = useInstrumentStore((state) => state.viewportZoom);
  const gridMetrics = useInstrumentStore((state) => state.gridMetrics);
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
  const isAutoResolution = gridResolutionMode !== 'manual';
  const displayedColumns = isAutoResolution
    ? gridMetrics.columns || autoColumns
    : Math.min(autoColumns, manualGridColumns);
  const displayedRows = isAutoResolution
    ? gridMetrics.rows || autoRows
    : Math.min(autoRows, manualGridRows);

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
      sectionId="grid"
      title="Grid"
    >
      <CellSizeControl />
      <ControlFieldRow label="Resolution">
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
      </ControlFieldRow>
      <div className="grid-dimensions-row" role="group" aria-label="Grid dimensions">
        <NumericInput
          aria-label="Columns"
          min={MINIMUM_GRID_CELLS}
          max={autoColumns}
          readOnly={isAutoResolution}
          value={displayedColumns}
          onChange={setManualGridColumns}
        />
        <X className="grid-dimensions-separator" aria-hidden="true" />
        <NumericInput
          aria-label="Rows"
          min={MINIMUM_GRID_CELLS}
          max={autoRows}
          readOnly={isAutoResolution}
          value={displayedRows}
          onChange={setManualGridRows}
        />
      </div>
      <Switch
        checked={wrapGrid}
        label="Wrap grid"
        onChange={setWrapGrid}
      />
      <ControlRow as="label">
        <span>Zoom</span>
        <Slider
          min="1"
          max="24"
          step="0.1"
          value={viewportZoom}
          onChange={(event) => setViewportZoom(Number(event.currentTarget.value))}
        />
        <output>{viewportZoom.toFixed(1)}x</output>
      </ControlRow>
    </CollapsibleSection>
  );
}
