import { Shuffle } from 'lucide-react';
import { Button } from '../../components/Button';
import { Select } from '../../components/Select';

type RandomizerGradientArchetypeOption<TValue extends string> = {
  id: TValue;
  label: string;
};

type RandomizerGradientRowProps<TValue extends string> = {
  ariaLabel: string;
  label: string;
  options: RandomizerGradientArchetypeOption<Exclude<TValue, 'any'>>[];
  value: TValue;
  onChange: (archetype: TValue) => void;
  onRandomize: () => void;
};

export function RandomizerGradientRow<TValue extends string>({
  ariaLabel,
  label,
  options,
  value,
  onChange,
  onRandomize,
}: RandomizerGradientRowProps<TValue>) {
  return (
    <div className="randomizer-gradient-row">
      <span>{label}</span>
      <div className="randomizer-gradient-controls">
        <Select
          ariaLabel={ariaLabel}
          className="randomizer-gradient-select"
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
          icon={<Shuffle size={18} strokeWidth={2.25} />}
          onClick={onRandomize}
        />
      </div>
    </div>
  );
}
