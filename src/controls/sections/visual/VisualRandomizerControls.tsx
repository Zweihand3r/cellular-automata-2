import { Shuffle } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '../../components/ui/Button';
import { Select } from '../../components/ui/select/Select';
import { ControlSummaryDetail } from '../../components/layout/ControlSummary';
import './VisualRandomizerControls.css';

export type VisualRandomizerOption = {
  id: string;
  label: string;
};

export type VisualRandomizerControlsProps<TValue extends string> = {
  ariaLabel: string;
  buttonLabel: string;
  // Disables the shuffle button; the selection stays editable.
  disabled?: boolean;
  label?: string;
  options: readonly VisualRandomizerOption[];
  summary?: ReactNode;
  value: TValue;
  onChange: (value: TValue) => void;
  onRandomize: () => void;
};

export function VisualRandomizerControls<TValue extends string>({
  ariaLabel,
  buttonLabel,
  disabled = false,
  label = 'Randomize',
  options,
  summary,
  value,
  onChange,
  onRandomize,
}: VisualRandomizerControlsProps<TValue>) {
  return (
    <div className="visual-randomizer-row">
      <span className="visual-randomizer-label">
        <span className="visual-randomizer-label-heading">
          <span>{label}</span>
        </span>
        {summary !== undefined && (
          <ControlSummaryDetail>{summary}</ControlSummaryDetail>
        )}
      </span>

      <div className="visual-randomizer-controls">
        <Select
          ariaLabel={ariaLabel}
          value={value}
          options={[
            { value: 'any' as TValue, label: 'Any' },
            ...options.map((style) => ({
              value: style.id as TValue,
              label: style.label,
            })),
          ]}
          onChange={onChange}
        />

        <Button
          aria-label={buttonLabel}
          disabled={disabled}
          icon={<Shuffle size={18} strokeWidth={2.25} />}
          onClick={onRandomize}
        />
      </div>
    </div>
  );
}
