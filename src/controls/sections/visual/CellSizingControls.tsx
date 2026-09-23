import {
  MAX_CELL_FILL,
  MIN_CELL_FILL,
  type CellSizingLayerId,
  type CellSizingMode,
  type CellSizingProfile,
} from '../../../constants/cellSizing';
import { getRefractoryStateCount } from '../../../simulation/rules/ruleStateCount';
import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { CellSizeControl } from '../../components/domain/grid/CellSizeControl';
import {
  ControlOverrideNote,
  ControlOverrideNoteButton,
} from '../../components/layout/ControlOverrideNote';
import { ControlRow } from '../../components/layout/ControlRow';
import {
  CELL_SIZING_SELECT_OPTIONS,
  REFRACTORY_CELL_SIZING_SELECT_OPTIONS,
} from '../../components/domain/visual/cellSizingMotionOptions';
import { Select, type SelectItem } from '../../components/ui/select/Select';
import { Slider } from '../../components/ui/Slider';
import { Switch } from '../../components/ui/Switch';
import './CellSizingControls.css';

const MOIRE_TOOLTIP =
  'A large-scale interference pattern created when similar repeating patterns overlap with a slight offset, rotation, or spacing difference.';

export function CellSizingControls() {
  const cellSizing = useInstrumentStore((state) => state.cellSizing);
  const cellSizingEnabled = useInstrumentStore(
    (state) => state.cellSizingEnabled,
  );
  const displayMode = useInstrumentStore((state) => state.displayMode);
  const cellSize = useInstrumentStore((state) => state.cellSize);
  const ageLoop = useInstrumentStore((state) => state.ageLoop);
  const trailLoop = useInstrumentStore((state) => state.trailLoop);
  const stateCount = useInstrumentStore((state) => state.rule.stateCount);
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

      {displayMode !== 'flat' && (
        <ControlOverrideNote>
          Cell sizing is currently available only in the Flat display.
        </ControlOverrideNote>
      )}

      <CellSizeControl />

      <fieldset
        className="cell-sizing-profiles"
        disabled={!cellSizingEnabled}
      >
        <CellSizingProfileControls
          layer="living"
          label="Living cells"
          modeOptions={CELL_SIZING_SELECT_OPTIONS}
          profile={cellSizing.living}
          onMaxFillChange={setCellSizingMaxFill}
          onMinFillChange={setCellSizingMinFill}
          onModeChange={setCellSizingMode}
        >
          {cellSizing.living.mode === 'pulse' && (
            <>
              <Switch
                checked={ageLoop}
                label="Age loop"
                onChange={setAgeLoop}
              />
              <ControlOverrideNote>
                {ageLoop
                  ? 'Pulse repeats seamlessly with Age Loop.'
                  : 'Pulse runs once and settles at minimum. Enable Age Loop for continuous motion.'}
              </ControlOverrideNote>
            </>
          )}
        </CellSizingProfileControls>

        <CellSizingProfileControls
          layer="refractory"
          label="Refractory"
          modeOptions={REFRACTORY_CELL_SIZING_SELECT_OPTIONS}
          profile={cellSizing.refractory}
          onMaxFillChange={setCellSizingMaxFill}
          onMinFillChange={setCellSizingMinFill}
          onModeChange={setCellSizingMode}
        >
          {refractoryStateCount === 0 && (
            <ControlOverrideNote>
              C2 has no refractory states. These settings are retained for C3+.
            </ControlOverrideNote>
          )}
          {refractoryStateCount === 1 && (
            <ControlOverrideNote>
              C3 has one refractory state, so Grow and Shrink cannot animate.
            </ControlOverrideNote>
          )}
        </CellSizingProfileControls>

        <CellSizingProfileControls
          layer="trails"
          label="Trails"
          modeOptions={CELL_SIZING_SELECT_OPTIONS}
          profile={cellSizing.trails}
          onMaxFillChange={setCellSizingMaxFill}
          onMinFillChange={setCellSizingMinFill}
          onModeChange={setCellSizingMode}
        >
          {cellSizing.trails.mode === 'pulse' && (
            <>
              <Switch
                checked={trailLoop}
                label="Trails loop"
                onChange={setTrailLoop}
              />
              <ControlOverrideNote>
                {trailLoop
                  ? 'Pulse repeats seamlessly with Trails Loop.'
                  : 'Pulse runs once and settles at minimum. Enable Trails Loop for continuous motion.'}
              </ControlOverrideNote>
            </>
          )}
        </CellSizingProfileControls>
      </fieldset>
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

type CellSizingProfileControlsProps = {
  children?: React.ReactNode;
  label: string;
  layer: CellSizingLayerId;
  modeOptions: readonly SelectItem<CellSizingMode>[];
  profile: CellSizingProfile;
  onMaxFillChange: (layer: CellSizingLayerId, value: number) => void;
  onMinFillChange: (layer: CellSizingLayerId, value: number) => void;
  onModeChange: (layer: CellSizingLayerId, mode: CellSizingMode) => void;
};

function CellSizingProfileControls({
  children,
  label,
  layer,
  modeOptions,
  profile,
  onMaxFillChange,
  onMinFillChange,
  onModeChange,
}: CellSizingProfileControlsProps) {
  const fixed = profile.mode === 'fixed';

  return (
    <div
      aria-label={`${label} sizing`}
      className="cell-sizing-profile"
      role="group"
    >
      <div className="cell-sizing-profile-heading">
        <h3>{label}</h3>
        <Select
          ariaLabel={`${label} sizing motion`}
          options={modeOptions}
          value={profile.mode}
          onChange={(mode) => onModeChange(layer, mode)}
        />
      </div>

      {!fixed && (
        <FillControl
          label="Minimum"
          max={profile.maxFill}
          value={profile.minFill}
          onChange={(value) => onMinFillChange(layer, value)}
        />
      )}

      <FillControl
        label={fixed ? 'Fill' : 'Maximum'}
        max={MAX_CELL_FILL}
        value={profile.maxFill}
        onChange={(value) => onMaxFillChange(layer, value)}
      />

      {children}
    </div>
  );
}

type FillControlProps = {
  label: string;
  max: number;
  value: number;
  onChange: (value: number) => void;
};

function FillControl({ label, max, value, onChange }: FillControlProps) {
  return (
    <ControlRow>
      <span>{label}</span>
      <Slider
        aria-label={`${label} cell fill`}
        max={max * 100}
        min={MIN_CELL_FILL * 100}
        step={1}
        value={Math.round(value * 100)}
        valueInput={{
          ariaLabel: `${label} cell fill value`,
          onChange: (nextValue) => onChange(nextValue / 100),
          suffix: '%',
        }}
      />
    </ControlRow>
  );
}
