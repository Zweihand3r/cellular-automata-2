import type { ReactNode } from 'react';
import type { CellSizingMode } from '../../../../constants/cellSizing';
import { ControlRow } from '../../layout/ControlRow';
import { Select, type SelectItem } from '../../ui/select/Select';
import { Slider } from '../../ui/Slider';
import './CellMotionProfileControls.css';

type CellMotionProfileControlsProps = {
  children?: ReactNode;
  label: string;
  mode: CellSizingMode;
  modeOptions: readonly SelectItem<CellSizingMode>[];
  minimum: number;
  maximum: number;
  range: {
    min: number;
    max: number;
    step: number;
    suffix: string;
    label: string;
    fixedLabel: string;
  };
  onModeChange: (mode: CellSizingMode) => void;
  onMinimumChange: (value: number) => void;
  onMaximumChange: (value: number) => void;
};

export function CellMotionProfileControls({
  children,
  label,
  mode,
  modeOptions,
  minimum,
  maximum,
  range,
  onModeChange,
  onMinimumChange,
  onMaximumChange,
}: CellMotionProfileControlsProps) {
  const fixed = mode === 'fixed';
  const rangeControl = (name: string, value: number, max: number, onChange: (value: number) => void) => (
    <ControlRow>
      <span>{name}</span>
      <Slider
        aria-label={`${label} ${name.toLowerCase()} ${range.label}`}
        min={range.min}
        max={max}
        step={range.step}
        value={value}
        valueInput={{
          ariaLabel: `${label} ${name.toLowerCase()} ${range.label} value`,
          onChange,
          suffix: range.suffix,
        }}
      />
    </ControlRow>
  );

  return (
    <div aria-label={`${label} ${range.label}`} className="cell-motion-profile" role="group">
      <div className="cell-motion-profile-heading">
        <h3>{label}</h3>
        <Select
          ariaLabel={`${label} ${range.label} motion`}
          options={modeOptions}
          value={mode}
          onChange={onModeChange}
        />
      </div>
      {!fixed && rangeControl('Minimum', minimum, maximum, onMinimumChange)}
      {rangeControl(fixed ? range.fixedLabel : 'Maximum', maximum, range.max, onMaximumChange)}
      {children}
    </div>
  );
}
