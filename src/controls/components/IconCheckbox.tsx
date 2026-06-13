import { Square, SquareCheckBig } from 'lucide-react';
import './IconCheckbox.css';

export type IconCheckboxProps = {
  checked: boolean;
  label: string;
  onChange: (checked: boolean) => void;
};

export function IconCheckbox({ checked, label, onChange }: IconCheckboxProps) {
  const CheckboxIcon = checked ? SquareCheckBig : Square;

  return (
    <label className="toggle-row icon-checkbox">
      <span>{label}</span>
      <span className="icon-checkbox-control">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.currentTarget.checked)}
        />
        <CheckboxIcon
          aria-hidden="true"
          size={20}
          strokeWidth={2.25}
        />
      </span>
    </label>
  );
}
