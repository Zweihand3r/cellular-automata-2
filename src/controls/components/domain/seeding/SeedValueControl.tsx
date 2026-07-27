import type { ReactNode } from 'react';
import { Button } from '../../ui/Button';
import './SeedValueControl.css';

export type SeedValueControlProps = {
  actionIcon: ReactNode;
  actionLabel: string;
  value: string;
  onChange: (value: string) => void;
  onReroll: () => void;
};

export function SeedValueControl({
  actionIcon,
  actionLabel,
  onChange,
  onReroll,
  value,
}: SeedValueControlProps) {
  return (
    <div className="seed-value-control">
      <label>
        <span>Seed value</span>
        <input
          type="text"
          value={value}
          onChange={(event) => onChange(event.currentTarget.value)}
        />
      </label>
      <Button
        aria-label={actionLabel}
        icon={actionIcon}
        title={actionLabel}
        onClick={onReroll}
      />
    </div>
  );
}
