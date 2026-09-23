import type { CellSizingLayerId, CellSizingMode } from '../../../constants/cellSizing';
import { useInstrumentStore } from '../../../state/useInstrumentStore';
import {
  CELL_SIZING_SELECT_OPTIONS,
  REFRACTORY_CELL_SIZING_SELECT_OPTIONS,
  getCellSizingMotionLabel,
} from '../../components/domain/visual/cellSizingMotionOptions';
import { ControlSummary } from '../../components/layout/ControlSummary';
import { Picker } from '../../components/ui/select/Picker';
import type { SelectOption } from '../../components/ui/select/Select';
import { VisibilityButtonToggle } from '../../components/ui/VisibilityButtonToggle';
import './CompactCellSizingSummary.css';

export function CompactCellSizingSummary() {
  const cellSizing = useInstrumentStore((state) => state.cellSizing);
  const cellSizingEnabled = useInstrumentStore(
    (state) => state.cellSizingEnabled,
  );
  const setCellSizingEnabled = useInstrumentStore(
    (state) => state.setCellSizingEnabled,
  );
  const setCellSizingMode = useInstrumentStore(
    (state) => state.setCellSizingMode,
  );

  return (
    <div className={[
      'compact-cell-sizing-summary',
      cellSizingEnabled ? '' : 'is-inactive',
    ].filter(Boolean).join(' ')}>
      <ControlSummary
        detail={(
          <span className="compact-cell-sizing-motions">
            <CompactMotionPicker
              disabled={!cellSizingEnabled}
              label="Living"
              layer="living"
              mode={cellSizing.living.mode}
              options={CELL_SIZING_SELECT_OPTIONS}
              onChange={setCellSizingMode}
            />
            <MotionSeparator />
            <CompactMotionPicker
              disabled={!cellSizingEnabled}
              label="Refractory"
              layer="refractory"
              mode={cellSizing.refractory.mode}
              options={REFRACTORY_CELL_SIZING_SELECT_OPTIONS}
              onChange={setCellSizingMode}
            />
            <MotionSeparator />
            <CompactMotionPicker
              disabled={!cellSizingEnabled}
              label="Trails"
              layer="trails"
              mode={cellSizing.trails.mode}
              options={CELL_SIZING_SELECT_OPTIONS}
              onChange={setCellSizingMode}
            />
          </span>
        )}
        title="Cell sizing"
      >
        <VisibilityButtonToggle
          enabled={cellSizingEnabled}
          subject="cell sizing"
          onToggle={() => setCellSizingEnabled(!cellSizingEnabled)}
        />
      </ControlSummary>
    </div>
  );
}

function MotionSeparator() {
  return (
    <span aria-hidden="true" className="compact-cell-sizing-separator">
      ·
    </span>
  );
}

type CompactMotionPickerProps = {
  disabled: boolean;
  label: string;
  layer: CellSizingLayerId;
  mode: CellSizingMode;
  options: readonly SelectOption<CellSizingMode>[];
  onChange: (layer: CellSizingLayerId, mode: CellSizingMode) => void;
};

function CompactMotionPicker({
  disabled,
  label,
  layer,
  mode,
  options,
  onChange,
}: CompactMotionPickerProps) {
  const motionLabel = getCellSizingMotionLabel(mode);
  const accessibleLabel = `${label} sizing motion: ${motionLabel}`;

  return (
    <Picker
      ariaLabel={accessibleLabel}
      className="compact-cell-sizing-motion-picker"
      disabled={disabled}
      options={options}
      showChevron={false}
      showSelectedIcon
      title={accessibleLabel}
      triggerLabel={label}
      value={mode}
      variant="summary"
      onChange={(nextMode) => onChange(layer, nextMode)}
    />
  );
}
