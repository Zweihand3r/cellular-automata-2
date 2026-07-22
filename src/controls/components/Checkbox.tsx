import type { RandomizerLockSection } from '../../state/useRandomizerStore';
import { LockToggle } from './LockToggle';
import './Checkbox.css';

export type CheckboxProps = {
  checked: boolean;
  disabled?: boolean;
  label: string;
  lockTarget?: RandomizerLockSection;
  onChange: (checked: boolean) => void;
};

export function Checkbox({
  checked,
  disabled = false,
  label,
  lockTarget,
  onChange,
}: CheckboxProps) {
  return (
    <div
      className={`toggle-row checkbox${disabled ? ' is-disabled' : ''}`}
      onClick={() => {
        if (!disabled) {
          onChange(!checked);
        }
      }}
    >
      <span className="checkbox-label">
        <span>{label}</span>
        {lockTarget ? (
          <span
            className="checkbox-lock"
            onClick={(event) => event.stopPropagation()}
          >
            <LockToggle disabled={disabled} target={lockTarget} />
          </span>
        ) : null}
      </span>
      <span className="checkbox-control">
        <input
          aria-label={label}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onClick={(event) => event.stopPropagation()}
          onChange={(event) => onChange(event.currentTarget.checked)}
        />
        <span
          className="checkbox-switch-track"
          aria-hidden="true"
        >
          <span className="checkbox-switch-thumb" />
        </span>
      </span>
    </div>
  );
}
