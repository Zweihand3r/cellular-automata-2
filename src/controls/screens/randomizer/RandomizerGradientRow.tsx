import { Shuffle } from 'lucide-react';
import { Button } from '../../components/Button';
import { Select } from '../../components/Select';
import './RandomizerGradientRow.css';

type RandomizerGradientArchetypeOption<TValue extends string> = {
  id: TValue;
  label: string;
};

type RandomizerGradientRowProps<TValue extends string> = {
  ariaLabel: string;
  disabled?: boolean;
  label: string;
  options: readonly RandomizerGradientArchetypeOption<Exclude<TValue, 'any'>>[];
  value: TValue;
  onChange: (archetype: TValue) => void;
  onRandomize: () => void;
};

export function RandomizerGradientRow<TValue extends string>({
  ariaLabel,
  disabled = false,
  label,
  options,
  value,
  onChange,
  onRandomize,
}: RandomizerGradientRowProps<TValue>) {
  return (
    <div
      aria-disabled={disabled}
      className={`randomizer-gradient-row${disabled ? ' is-disabled' : ''}`}
    >
      <span>{label}</span>
      <div className="randomizer-gradient-controls">
        <Select
          ariaLabel={ariaLabel}
          className="randomizer-gradient-select"
          disabled={disabled}
          value={value}
          options={[
            { value: 'any' as TValue, label: 'Any' },
            ...options.map((archetype) => ({
              value: archetype.id as TValue,
              label: archetype.label,
            })),
          ]}
          onChange={onChange}
        />
        <Button
          aria-label={`Randomize ${label.toLowerCase()}`}
          disabled={disabled}
          icon={<Shuffle size={18} strokeWidth={2.25} />}
          onClick={onRandomize}
        />
      </div>
    </div>
  );
}
