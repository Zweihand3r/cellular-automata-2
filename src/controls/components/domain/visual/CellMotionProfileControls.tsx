import type { ReactNode } from 'react';
import { ButtonGroup, ButtonGroupToggle } from '../../ui/ButtonGroup';
import { CellMotionCurveEditor } from './CellMotionCurveEditor';
import {
  type CellMotionPhase,
  type CellMotionRange,
  switchCellMotionMode,
  type CellMotionProfileValue,
} from './cellMotionCurve';
import {
  CELL_SIZING_SELECT_OPTIONS,
  REFRACTORY_CELL_SIZING_SELECT_OPTIONS,
} from './cellSizingMotionOptions';
import './CellMotionProfileControls.css';

type CellMotionProfileControlsProps = {
  allowPulse: boolean;
  children?: ReactNode;
  disabled?: boolean;
  label: string;
  phase: CellMotionPhase;
  profile: CellMotionProfileValue;
  range: CellMotionRange;
  showValueInputs?: boolean;
  onProfileChange: (profile: CellMotionProfileValue) => void;
};

export function CellMotionProfileControls({
  allowPulse,
  children,
  disabled = false,
  label,
  phase,
  profile,
  range,
  showValueInputs,
  onProfileChange,
}: CellMotionProfileControlsProps) {
  const modeOptions = allowPulse
    ? CELL_SIZING_SELECT_OPTIONS
    : REFRACTORY_CELL_SIZING_SELECT_OPTIONS;

  return (
    <div aria-label={`${label} ${range.label}`} className="cell-motion-profile" role="group">
      <div className="cell-motion-profile-heading">
        <h3>{label}</h3>
        <ButtonGroup
          ariaLabel={`${label} ${range.label} motion`}
          sizing="content"
        >
          {modeOptions.map(({ value, label: optionLabel, icon: Icon }) => (
            <ButtonGroupToggle
              key={value}
              aria-label={optionLabel}
              disabled={disabled}
              icon={Icon && <Icon aria-hidden="true" />}
              pressed={profile.mode === value}
              title={optionLabel}
              onToggle={() => onProfileChange(switchCellMotionMode(profile, value, range))}
            />
          ))}
        </ButtonGroup>
      </div>
      <CellMotionCurveEditor
        disabled={disabled}
        label={label}
        phase={phase}
        profile={profile}
        range={range}
        showValueInputs={showValueInputs}
        onChange={onProfileChange}
      />
      {children}
    </div>
  );
}
