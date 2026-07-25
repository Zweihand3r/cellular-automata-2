import type { RandomizerLockSection } from '../../state/useRandomizerStore';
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
    <span className="control-lock-label">
      <span>{label}</span>
      <LockToggle target={target} />
    </span>
  );
}
