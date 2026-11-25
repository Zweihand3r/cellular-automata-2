import type { RandomizerLockSection } from '../../../../state/useRandomizerStore';
import type { ReactNode } from 'react';
import { LockToggle } from './LockToggle';
import './ControlLockLabel.css';

export type ControlLockLabelProps = {
  label: string;
  target: RandomizerLockSection;
};

export function ControlLockLabel({
  label,
  target,
}: ControlLockLabelProps) {
  return (
    <ControlLockLabelView
      label={label}
      lockControl={<LockToggle target={target} />}
    />
  );
}

export function ControlLockLabelView({
  label,
  lockControl,
}: {
  label: ReactNode;
  lockControl: ReactNode;
}) {
  return (
    <span className="control-lock-label">
      <span>{label}</span>
      {lockControl}
    </span>
  );
}
