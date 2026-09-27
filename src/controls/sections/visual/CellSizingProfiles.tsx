import {
  MAX_CELL_FILL,
  MIN_CELL_FILL,
  type CellSizingLayerId,
  type CellSizingMode,
  type CellSizingProfile,
  type CellSizingSettings,
} from '../../../constants/cellSizing';
import {
  CELL_SIZING_SELECT_OPTIONS,
  REFRACTORY_CELL_SIZING_SELECT_OPTIONS,
} from '../../components/domain/visual/cellSizingMotionOptions';
import { ControlOverrideNote } from '../../components/layout/ControlOverrideNote';
import { ControlRow } from '../../components/layout/ControlRow';
import { Select, type SelectItem } from '../../components/ui/select/Select';
import { Slider } from '../../components/ui/Slider';
import { Switch } from '../../components/ui/Switch';
import './CellSizingControls.css';

export type CellSizingProfilesProps = {
  ageLoop: boolean;
  cellSizing: CellSizingSettings;
  enabled: boolean;
  refractoryStateCount: number;
  trailLoop: boolean;
  onAgeLoopChange: (enabled: boolean) => void;
  onMaxFillChange: (layer: CellSizingLayerId, value: number) => void;
  onMinFillChange: (layer: CellSizingLayerId, value: number) => void;
  onModeChange: (layer: CellSizingLayerId, mode: CellSizingMode) => void;
  onTrailLoopChange: (enabled: boolean) => void;
};

export function CellSizingProfiles({
  ageLoop,
  cellSizing,
  enabled,
  refractoryStateCount,
  trailLoop,
  onAgeLoopChange,
  onMaxFillChange,
  onMinFillChange,
  onModeChange,
  onTrailLoopChange,
}: CellSizingProfilesProps) {
  return (
    <fieldset className="cell-sizing-profiles" disabled={!enabled}>
      <CellSizingProfileControls
        layer="living"
        label="Living cells"
        modeOptions={CELL_SIZING_SELECT_OPTIONS}
        profile={cellSizing.living}
        onMaxFillChange={onMaxFillChange}
        onMinFillChange={onMinFillChange}
        onModeChange={onModeChange}
      >
        {cellSizing.living.mode === 'pulse' && (
          <>
            <Switch
              checked={ageLoop}
              label="Age loop"
              onChange={onAgeLoopChange}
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
        onMaxFillChange={onMaxFillChange}
        onMinFillChange={onMinFillChange}
        onModeChange={onModeChange}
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
        onMaxFillChange={onMaxFillChange}
        onMinFillChange={onMinFillChange}
        onModeChange={onModeChange}
      >
        {cellSizing.trails.mode === 'pulse' && (
          <>
            <Switch
              checked={trailLoop}
              label="Trails loop"
              onChange={onTrailLoopChange}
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
  );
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
