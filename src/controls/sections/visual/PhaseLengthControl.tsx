import type { RandomizerLockSection } from '../../../state/useRandomizerStore';
import type { ReactNode } from 'react';
import {
  ControlLockLabel,
  ControlLockLabelView,
} from '../../components/domain/randomizer/ControlLockLabel';
import { ControlRow } from '../../components/layout/ControlRow';
import { NumericInput } from '../../components/ui/NumericInput';
import './PhaseLengthControl.css';

export type PhaseLengthControlProps = {
  ariaLabel?: string;
  label: string;
  lockControl?: ReactNode;
  lockTarget?: RandomizerLockSection;
  max: number;
  value: number;
  onChange: (value: number) => void;
};

export function PhaseLengthControl({
  ariaLabel,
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
        aria-label={ariaLabel ?? label}
        max={max}
        min={1}
        value={value}
        onChange={onChange}
      />
      <output>steps</output>
    </ControlRow>
  );
}
