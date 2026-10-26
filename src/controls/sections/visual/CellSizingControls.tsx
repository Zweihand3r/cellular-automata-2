import { getRefractoryStateCount } from '../../../simulation/rules/ruleStateCount';
import {
  selectMaximumActiveRuleStateCount,
  useInstrumentStore,
} from '../../../state/useInstrumentStore';
import { CellSizeControl } from '../../components/domain/grid/CellSizeControl';
import {
  ControlOverrideNote,
  ControlOverrideNoteButton,
} from '../../components/layout/ControlOverrideNote';
import { CellSizingProfiles } from './CellSizingProfiles';

const MOIRE_TOOLTIP =
  'A large-scale interference pattern created when similar repeating patterns overlap with a slight offset, rotation, or spacing difference.';

export function CellSizingControls() {
  const cellSizing = useInstrumentStore((state) => state.cellSizing);
  const cellSizingEnabled = useInstrumentStore(
    (state) => state.cellSizingEnabled,
  );
  const displayMode = useInstrumentStore((state) => state.displayMode);
  const surfaceType = useInstrumentStore((state) => state.surfaceType);
  const cellSize = useInstrumentStore((state) => state.cellSize);
  const ageLoop = useInstrumentStore((state) => state.ageLoop);
  const trailLoop = useInstrumentStore((state) => state.trailLoop);
  const stateCount = useInstrumentStore(selectMaximumActiveRuleStateCount);
  const setAgeLoop = useInstrumentStore((state) => state.setAgeLoop);
  const setCellSize = useInstrumentStore((state) => state.setCellSize);
  const setCellSizingMode = useInstrumentStore(
    (state) => state.setCellSizingMode,
  );
  const setCellSizingMinFill = useInstrumentStore(
    (state) => state.setCellSizingMinFill,
  );
  const setCellSizingMaxFill = useInstrumentStore(
    (state) => state.setCellSizingMaxFill,
  );
  const setTrailLoop = useInstrumentStore((state) => state.setTrailLoop);
  const refractoryStateCount = getRefractoryStateCount(stateCount);
  const cellSizeGuidance = cellSizingEnabled && displayMode === 'flat'
    ? getCellSizeGuidance(cellSize, setCellSize)
    : null;

  return (
    <div className="cell-sizing-controls">
      {cellSizeGuidance && (
        <ControlOverrideNote>
          {cellSizeGuidance.message}
          {cellSizeGuidance.showZoomHint
            && ' Zoom in for a better effect.'}
        </ControlOverrideNote>
      )}

      {displayMode === 'planet' && (
        <ControlOverrideNote>
          Cell sizing is available in Flat and Cityscape views.
        </ControlOverrideNote>
      )}
      {displayMode === 'spatial' && (
        <ControlOverrideNote>
          {surfaceType === 'smooth'
            ? 'Landscape uses a connected surface. Cell sizing is inactive; its settings are retained for Flat and Cityscape.'
            : 'Cell sizing changes square column footprints. Height profiles are in the Scene section.'}
        </ControlOverrideNote>
      )}

      <CellSizeControl />

      <CellSizingProfiles
        ageLoop={ageLoop}
        cellSizing={cellSizing}
        enabled={cellSizingEnabled}
        refractoryStateCount={refractoryStateCount}
        trailLoop={trailLoop}
        onAgeLoopChange={setAgeLoop}
        onMaxFillChange={setCellSizingMaxFill}
        onMinFillChange={setCellSizingMinFill}
        onModeChange={setCellSizingMode}
        onTrailLoopChange={setTrailLoop}
      />
    </div>
  );
}

function getCellSizeGuidance(
  cellSize: number,
  setCellSize: (cellSize: number) => void,
) {
  if (cellSize === 1) {
    return {
      message: 'At 1px, size changes may only become visible after zooming.',
      showZoomHint: false,
    };
  }

  if (cellSize <= 5) {
    return {
      message: (
        <>
          Small-cell rendering is pixel-limited. At 5px and below, sizing can
          produce uneven or{' '}
          <ControlOverrideNoteButton
            aria-description={MOIRE_TOOLTIP}
            aria-label="What is a moiré pattern?"
            tooltip={MOIRE_TOOLTIP}
          >
            moiré
          </ControlOverrideNoteButton>
          -like patterns.
        </>
      ),
      showZoomHint: true,
    };
  }

  if (cellSize <= 11) {
    return {
      message: (
        <>
          <ControlOverrideNoteButton
            aria-label="Set cell size to 12px"
            onClick={() => setCellSize(12)}
          >
            12px
          </ControlOverrideNoteButton>
          {' is the minimum recommended cell size for clear sizing.'}
        </>
      ),
      showZoomHint: true,
    };
  }

  if (cellSize <= 23) {
    return {
      message: (
        <>
          Cell sizes of{' '}
          <ControlOverrideNoteButton
            aria-label="Set cell size to 24px"
            onClick={() => setCellSize(24)}
          >
            24px
          </ControlOverrideNoteButton>
          {' and above are recommended for the strongest sizing effect.'}
        </>
      ),
      showZoomHint: false,
    };
  }

  return null;
}
