import { Square, SquareCheckBig } from 'lucide-react';
import './Checkbox.css';

export type CheckboxProps = {
  checked: boolean;
  label: string;
  onChange: (checked: boolean) => void;
};

export function Checkbox({ checked, label, onChange }: CheckboxProps) {
  const CheckboxIcon = checked ? SquareCheckBig : Square;

  return (
    <label className="toggle-row checkbox">
      <span>{label}</span>
      <span className="checkbox-control">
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
