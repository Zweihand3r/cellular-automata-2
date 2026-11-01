import {
  MAX_CELL_FILL,
  MIN_CELL_FILL,
  type CellSizingLayerId,
  type CellSizingProfile,
  type CellSizingSettings,
} from '../../../constants/cellSizing';
import { ControlOverrideNote } from '../../components/layout/ControlOverrideNote';
import { CellMotionProfileControls } from '../../components/domain/visual/CellMotionProfileControls';
import {
  getCellMotionPhase,
  type CellMotionPhase,
  type CellMotionRange,
} from '../../components/domain/visual/cellMotionCurve';
import { Switch } from '../../components/ui/Switch';
import './CellSizingControls.css';

const FILL_RANGE: CellMotionRange = {
  min: MIN_CELL_FILL * 100,
  max: MAX_CELL_FILL * 100,
  step: 1,
  suffix: '%',
  label: 'cell fill',
  kind: 'fill',
};

export type CellSizingProfilesProps = {
  ageLength: number;
  ageLoop: boolean;
  cellSizing: CellSizingSettings;
  enabled: boolean;
  refractoryStateCount: number;
  trailLength: number;
  trailLoop: boolean;
  onAgeLoopChange: (enabled: boolean) => void;
  onProfileChange: (layer: CellSizingLayerId, profile: CellSizingProfile) => void;
  onTrailLoopChange: (enabled: boolean) => void;
};

export function CellSizingProfiles({
  ageLength,
  ageLoop,
  cellSizing,
  enabled,
  refractoryStateCount,
  trailLength,
  trailLoop,
  onAgeLoopChange,
  onProfileChange,
  onTrailLoopChange,
}: CellSizingProfilesProps) {
  const phaseOptions = { ageLength, ageLoop, refractoryStateCount, trailLength, trailLoop };

  return (
    <fieldset className="cell-sizing-profiles" disabled={!enabled}>
      <CellSizingProfileControls
        disabled={!enabled}
        layer="living"
        label="Living cells"
        phase={getCellMotionPhase('living', phaseOptions)}
        profile={cellSizing.living}
        onProfileChange={onProfileChange}
      >
        {cellSizing.living.mode === 'pulse' && (
          <>
            <Switch
              checked={ageLoop}
              label="Age loop"
              onChange={onAgeLoopChange}
            />
            {!ageLoop && (
              <ControlOverrideNote>
                Pulse plays once, then holds at the base.
              </ControlOverrideNote>
            )}
          </>
        )}
      </CellSizingProfileControls>

      <CellSizingProfileControls
        disabled={!enabled}
        layer="refractory"
        label="Refractory"
        phase={getCellMotionPhase('refractory', phaseOptions)}
        profile={cellSizing.refractory}
        onProfileChange={onProfileChange}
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
        disabled={!enabled}
        layer="trails"
        label="Trails"
        phase={getCellMotionPhase('trails', phaseOptions)}
        profile={cellSizing.trails}
        onProfileChange={onProfileChange}
      >
        {cellSizing.trails.mode === 'pulse' && (
          <>
            <Switch
              checked={trailLoop}
              label="Trails loop"
              onChange={onTrailLoopChange}
            />
            {!trailLoop && (
              <ControlOverrideNote>
                Pulse plays once, then holds at the base.
              </ControlOverrideNote>
            )}
          </>
        )}
      </CellSizingProfileControls>
    </fieldset>
  );
}

type CellSizingProfileControlsProps = {
  children?: React.ReactNode;
  disabled: boolean;
  label: string;
  layer: CellSizingLayerId;
  phase: CellMotionPhase;
  profile: CellSizingProfile;
  onProfileChange: (layer: CellSizingLayerId, profile: CellSizingProfile) => void;
};

function CellSizingProfileControls({
  children,
  disabled,
  label,
  layer,
  phase,
  profile,
  onProfileChange,
}: CellSizingProfileControlsProps) {
  return (
    <CellMotionProfileControls
      allowPulse={layer !== 'refractory'}
      disabled={disabled}
      label={label}
      phase={phase}
      profile={{
        mode: profile.mode,
        minimum: Math.round(profile.minFill * 100),
        maximum: Math.round(profile.maxFill * 100),
      }}
      range={FILL_RANGE}
      showValueInputs={false}
      onProfileChange={(next) => onProfileChange(layer, {
        mode: next.mode,
        minFill: next.minimum / 100,
        maxFill: next.maximum / 100,
      })}
    >
      {children}
    </CellMotionProfileControls>
  );
}
