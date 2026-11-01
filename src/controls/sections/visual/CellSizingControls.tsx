import { RECOMMENDED_SIZING_CELL_PIXELS } from '../../../constants/grid';
import { getRefractoryStateCount } from '../../../simulation/rules/ruleStateCount';
import {
  selectMaximumActiveRuleStateCount,
  useInstrumentStore,
} from '../../../state/useInstrumentStore';
import {
  formatCellPixels,
  getFittedCellSize,
  getViewportGridPreset,
} from '../../components/domain/grid/gridResolutionPresets';
import {
  ControlOverrideNote,
  ControlOverrideNoteButton,
} from '../../components/layout/ControlOverrideNote';
import { CellSizingProfiles } from './CellSizingProfiles';

export function CellSizingControls() {
  const cellSizing = useInstrumentStore((state) => state.cellSizing);
  const cellSizingEnabled = useInstrumentStore(
    (state) => state.cellSizingEnabled,
  );
  const displayMode = useInstrumentStore((state) => state.displayMode);
  const ageLength = useInstrumentStore((state) => state.ageLength);
  const ageLoop = useInstrumentStore((state) => state.ageLoop);
  const trailLength = useInstrumentStore((state) => state.trailLength);
  const trailLoop = useInstrumentStore((state) => state.trailLoop);
  const stateCount = useInstrumentStore(selectMaximumActiveRuleStateCount);
  const setAgeLoop = useInstrumentStore((state) => state.setAgeLoop);
  const setCellSizingProfile = useInstrumentStore(
    (state) => state.setCellSizingProfile,
  );
  const setTrailLoop = useInstrumentStore((state) => state.setTrailLoop);
  const refractoryStateCount = getRefractoryStateCount(stateCount);

  return (
    <div className="cell-sizing-controls">
      {cellSizingEnabled && displayMode === 'flat' && <CellSizingResolutionNote />}

      <CellSizingProfiles
        ageLength={ageLength}
        ageLoop={ageLoop}
        cellSizing={cellSizing}
        enabled={cellSizingEnabled}
        refractoryStateCount={refractoryStateCount}
        trailLength={trailLength}
        trailLoop={trailLoop}
        onAgeLoopChange={setAgeLoop}
        onProfileChange={setCellSizingProfile}
        onTrailLoopChange={setTrailLoop}
      />
    </div>
  );
}

function CellSizingResolutionNote() {
  const cellSize = useInstrumentStore((state) => state.cellSize);
  const autoResolution = useInstrumentStore((state) => state.gridResolutionMode !== 'manual');
  const gridMetrics = useInstrumentStore((state) => state.gridMetrics);
  const columns = useInstrumentStore((state) => state.manualGridColumns);
  const rows = useInstrumentStore((state) => state.manualGridRows);
  const setCellSize = useInstrumentStore((state) => state.setCellSize);
  const setGridDimensions = useInstrumentStore((state) => state.setGridDimensions);

  if (autoResolution) {
    if (cellSize >= RECOMMENDED_SIZING_CELL_PIXELS) return null;
    return (
      <ControlOverrideNote>
        For clearer sizing, use{' '}
        <ControlOverrideNoteButton
          aria-label={`Set cell size to ${RECOMMENDED_SIZING_CELL_PIXELS}px`}
          onClick={() => setCellSize(RECOMMENDED_SIZING_CELL_PIXELS)}
        >
          {RECOMMENDED_SIZING_CELL_PIXELS}px
        </ControlOverrideNoteButton>
        {' cells or zoom in.'}
      </ControlOverrideNote>
    );
  }

  const currentCellPixels = getFittedCellSize(gridMetrics, columns, rows);
  if (currentCellPixels === null || currentCellPixels >= RECOMMENDED_SIZING_CELL_PIXELS) return null;

  const recommended = getViewportGridPreset(gridMetrics, RECOMMENDED_SIZING_CELL_PIXELS);
  if (!recommended || recommended.cellPixels <= currentCellPixels) {
    return <ControlOverrideNote>Zoom in for clearer cell sizing.</ControlOverrideNote>;
  }

  return (
    <ControlOverrideNote>
      For clearer sizing, use{' '}
      <ControlOverrideNoteButton
        aria-label={`Set grid resolution to ${recommended.columns} by ${recommended.rows}`}
        title="Changing resolution reapplies the current seed"
        onClick={() => setGridDimensions(recommended.columns, recommended.rows)}
      >
        {recommended.columns} × {recommended.rows}
      </ControlOverrideNoteButton>
      {` (~${formatCellPixels(recommended.cellPixels)} cells at Fit) or zoom in.`}
    </ControlOverrideNote>
  );
}
