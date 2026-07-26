import type { ReactNode } from 'react';
import type { RandomizerLockSection } from '../../state/useRandomizerStore';
import { LockToggle } from './LockToggle';
import './Switch.css';

export type SwitchProps = {
  checked: boolean;
  disabled?: boolean;
  label: string;
  lockControl?: ReactNode;
  lockTarget?: RandomizerLockSection;
  onChange: (checked: boolean) => void;
};

export function Switch({
  checked,
  disabled = false,
  label,
  lockControl,
  lockTarget,
  onChange,
}: SwitchProps) {
  return (
    <div
      className={`toggle-row switch${disabled ? ' is-disabled' : ''}`}
      onClick={() => {
        if (!disabled) {
          onChange(!checked);
        }
      }}
    >
      <span className="switch-label">
        <span>{label}</span>
        {lockControl ? (
          <span onClick={(event) => event.stopPropagation()}>
            {lockControl}
          </span>
        ) : lockTarget ? (
          <span
            onClick={(event) => event.stopPropagation()}
          >
            <LockToggle disabled={disabled} target={lockTarget} />
          </span>
        ) : null}
      </span>
      <span className="switch-control">
        <input
          aria-label={label}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onClick={(event) => event.stopPropagation()}
          onChange={(event) => onChange(event.currentTarget.checked)}
        />
        <span
          className="switch-track"
          aria-hidden="true"
        >
          <span className="switch-thumb" />
        </span>
      </span>
    </div>
  );
}
