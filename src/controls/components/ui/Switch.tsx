import type { ReactNode } from 'react';
import './Switch.css';

export type SwitchProps = {
  checked: boolean;
  ariaLabel?: string;
  disabled?: boolean;
  label: string;
  lockControl?: ReactNode;
  onChange: (checked: boolean) => void;
};

export function Switch({
  ariaLabel,
  checked,
  disabled = false,
  label,
  lockControl,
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
        ) : null}
      </span>
      <span className="switch-control">
        <input
          aria-label={ariaLabel ?? label}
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
