import type { ReactNode } from 'react';
import { ControlFieldRow } from '../../layout/ControlFieldRow';
import { Button } from '../../ui/Button';
import { TextInput } from '../../ui/TextInput';
import './SeedValueControl.css';

export type SeedValueControlProps = {
  actionIcon: ReactNode;
  actionLabel: string;
  value: string;
  onChange: (value: string) => void;
  onReroll: () => void;
};

// The seed value inline with its label, like the other field rows:
// Seed [value] [reroll].
export function SeedValueControl({
  actionIcon,
  actionLabel,
  onChange,
  onReroll,
  value,
}: SeedValueControlProps) {
  return (
    <ControlFieldRow className="seed-value-control" label="Seed">
      <div className="seed-value-actions">
        <TextInput
          aria-label="Seed value"
          type="text"
          value={value}
          onChange={(event) => onChange(event.currentTarget.value)}
        />
        <Button
          aria-label={actionLabel}
          icon={actionIcon}
          title={actionLabel}
          onClick={onReroll}
        />
      </div>
    </ControlFieldRow>
  );
}
