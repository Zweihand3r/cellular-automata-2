import type { RandomizerLockSection } from '../../../state/useRandomizerStore';
import type { ReactNode } from 'react';
import {
  ControlLockLabel,
  ControlLockLabelView,
} from '../../components/ControlLockLabel';
import { ControlRow } from '../../components/ControlRow';
import { NumericInput } from '../../components/NumericInput';
import './PhaseLengthControl.css';

export type PhaseLengthControlProps = {
  label: string;
  lockControl?: ReactNode;
  lockTarget?: RandomizerLockSection;
  max: number;
  value: number;
  onChange: (value: number) => void;
};

export function PhaseLengthControl({
  label,
  lockControl,
  lockTarget,
  max,
  onChange,
  value,
}: PhaseLengthControlProps) {
  return (
    <ControlRow className="phase-length-control">
      {lockControl
        ? <ControlLockLabelView label={label} lockControl={lockControl} />
        : lockTarget
        ? <ControlLockLabel label={label} target={lockTarget} />
        : <span>{label}</span>}
      <NumericInput
        aria-label={label}
        max={max}
        min={1}
        value={value}
        onChange={onChange}
      />
      <output>steps</output>
    </ControlRow>
  );
}
