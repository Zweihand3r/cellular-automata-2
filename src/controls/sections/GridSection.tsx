import { Grid3x3, Repeat2, Scaling, X } from 'lucide-react';
import { MINIMUM_GRID_CELLS } from '../../constants/defaults';
import { MAX_CELL_SIZE, MIN_CELL_SIZE } from '../../constants/options';
import { MAX_GRID_DIMENSION, PLANET_GRID_PRESETS, SQUARE_GRID_PRESETS } from '../../constants/grid';
import type { GridResolutionMode } from '../../simulation/engine/engineTypes';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { usePauseSimulationInteraction } from '../hooks/usePauseSimulationInteraction';
import { CellSizeControl } from '../components/domain/grid/CellSizeControl';
import { getViewportGridPresets } from '../components/domain/grid/gridResolutionPresets';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlRow } from '../components/layout/ControlRow';
import { Switch } from '../components/ui/Switch';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { NumericInput } from '../components/ui/NumericInput';
import { Select } from '../components/ui/select/Select';
import { Slider } from '../components/ui/Slider';
import { ToolbarSelect } from '../components/ui/select/ToolbarSelect';
import { ToolbarSliderPopover } from '../components/ui/ToolbarSliderPopover';
import './GridSection.css';

const GRID_RESOLUTION_OPTIONS = [
  { value: 'manual', label: 'Manual' },
  { value: 'auto-odd', label: 'Auto odd' },
  { value: 'auto-even', label: 'Auto even' },
] as const;

const GRID_RESOLUTION_SHORT_LABELS: Record<GridResolutionMode, string> = {
  manual: 'Manual',
  'auto-odd': 'Odd',
  'auto-even': 'Even',
};

export function GridSection() {
  const cellSize = useInstrumentStore((state) => state.cellSize);
  const displayMode = useInstrumentStore((state) => state.displayMode);
  const sceneForm = useInstrumentStore((state) => state.sceneForm);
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
  const setGridDimensions = useInstrumentStore((state) => state.setGridDimensions);
  const setViewportZoom = useInstrumentStore((state) => state.setViewportZoom);
  const setWrapGrid = useInstrumentStore((state) => state.setWrapGrid);
  const { beginInteraction, endInteraction } = usePauseSimulationInteraction();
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
    : manualGridColumns;
  const displayedRows = isAutoResolution
    ? gridMetrics.rows || autoRows
    : manualGridRows;
  const presets = (displayMode === 'flat'
    ? getViewportGridPresets(gridMetrics)
    : sceneForm === 'planet' ? PLANET_GRID_PRESETS : SQUARE_GRID_PRESETS
  ).filter((preset) => preset.columns <= (gridMetrics.maxColumns || MAX_GRID_DIMENSION)
    && preset.rows <= (gridMetrics.maxRows || MAX_GRID_DIMENSION));
  const selectedPreset = !isAutoResolution
    ? presets.find((preset) => preset.columns === displayedColumns && preset.rows === displayedRows)
    : undefined;
  const applyPreset = (value: number) => {
    const preset = presets.find((option) => option.value === value);
    if (preset) setGridDimensions(preset.columns, preset.rows);
  };

  return (
    <CollapsibleSection
      controls={[
        {
          id: 'grid-resolution-mode',
          visibility: 'collapsed',
          content: (
            <ToolbarSelect
              ariaLabel="Grid resolution mode"
              maxWidth={62}
              options={GRID_RESOLUTION_OPTIONS}
              triggerLabel={GRID_RESOLUTION_SHORT_LABELS[gridResolutionMode]}
              value={gridResolutionMode}
              onChange={(nextMode) => setGridResolutionMode(
                nextMode as GridResolutionMode,
              )}
            />
          ),
        },
        {
          id: 'grid-cell-size',
          hidden: !isAutoResolution,
          visibility: 'collapsed',
          content: (
            <ToolbarSliderPopover
              ariaValueText={`${cellSize}px cells`}
              icon={Grid3x3}
              label={`Adjust cell size, ${cellSize}px`}
              max={MAX_CELL_SIZE}
              min={MIN_CELL_SIZE}
              output={`${cellSize}px`}
              popoverLabel="Cell size"
              value={cellSize}
              onChange={setCellSize}
              onInteractionEnd={endInteraction}
              onInteractionStart={beginInteraction}
            />
          ),
        },
        {
          id: 'grid-quick-size',
          hidden: isAutoResolution,
          visibility: 'collapsed',
          content: (
            <ToolbarSelect
              ariaLabel="Grid resolution shortcut"
              disabled={presets.length === 0}
              title="Quick size — changing resolution reapplies the current seed"
              triggerIcon={Scaling}
              triggerLabel={selectedPreset?.label ?? 'Custom'}
              options={presets}
              value={selectedPreset?.value ?? 0}
              onChange={applyPreset}
            />
          ),
        },
        {
          icon: Repeat2,
          label: 'Enable wrap grid',
          pressed: wrapGrid,
          pressedLabel: 'Disable wrap grid',
          visibility: 'collapsed',
          onToggle: () => setWrapGrid(!wrapGrid),
        },
      ]}
      sectionId="grid"
      title="Grid"
    >
      <ControlFieldRow label="Resolution">
        <Select
          ariaLabel="Grid size mode"
          value={gridResolutionMode}
          options={GRID_RESOLUTION_OPTIONS}
          onChange={(nextMode) => setGridResolutionMode(nextMode as GridResolutionMode)}
        />
      </ControlFieldRow>
      <div className="grid-dimensions-row" role="group" aria-label="Grid dimensions">
        <NumericInput
          aria-label="Columns"
          min={MINIMUM_GRID_CELLS}
          max={gridMetrics.maxColumns || MAX_GRID_DIMENSION}
          readOnly={isAutoResolution}
          value={displayedColumns}
          onChange={setManualGridColumns}
        />
        <X className="grid-dimensions-separator" aria-hidden="true" />
        <NumericInput
          aria-label="Rows"
          min={MINIMUM_GRID_CELLS}
          max={gridMetrics.maxRows || MAX_GRID_DIMENSION}
          readOnly={isAutoResolution}
          value={displayedRows}
          onChange={setManualGridRows}
        />
        <Select
          ariaLabel="Grid resolution shortcut"
          disabled={presets.length === 0}
          title="Quick size — changing resolution reapplies the current seed"
          triggerIcon={Scaling}
          options={presets}
          value={selectedPreset?.value ?? 0}
          onChange={applyPreset}
        />
      </div>
      {isAutoResolution && <CellSizeControl />}
      <Switch
        checked={wrapGrid}
        label="Wrap grid"
        onChange={setWrapGrid}
      />
      {displayMode === 'flat' && (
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
      )}
    </CollapsibleSection>
  );
}
