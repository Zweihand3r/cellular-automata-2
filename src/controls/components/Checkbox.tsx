import { Square, SquareCheckBig } from 'lucide-react';
import type { RandomizerLockSection } from '../../state/useRandomizerStore';
import { LockToggle } from './LockToggle';
import './Checkbox.css';

export type CheckboxProps = {
  checked: boolean;
  label: string;
  lockTarget?: RandomizerLockSection;
  onChange: (checked: boolean) => void;
};

export function Checkbox({
  checked,
  label,
  lockTarget,
  onChange,
}: CheckboxProps) {
  const CheckboxIcon = checked ? SquareCheckBig : Square;

  return (
    <div
      className="toggle-row checkbox"
      onClick={() => onChange(!checked)}
    >
      <span className="checkbox-label">
        <span>{label}</span>
        {lockTarget ? (
          <span
            className="checkbox-lock"
            onClick={(event) => event.stopPropagation()}
          >
            <LockToggle target={lockTarget} />
          </span>
        ) : null}
      </span>
      <span className="checkbox-control">
        <input
          aria-label={label}
          type="checkbox"
          checked={checked}
          onClick={(event) => event.stopPropagation()}
          onChange={(event) => onChange(event.currentTarget.checked)}
        />
        <CheckboxIcon
          aria-hidden="true"
          size={20}
          strokeWidth={2.25}
        />
      </span>
    </div>
  );
}
