import { Shuffle } from 'lucide-react';
import { Button } from '../../components/Button';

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
        <select
          aria-label={ariaLabel}
          className="visual-select randomizer-gradient-select"
          value={value}
          onChange={(event) => onChange(event.currentTarget.value as TValue)}
        >
          <option value="any">Any</option>
          {options.map((archetype) => (
            <option key={archetype.id} value={archetype.id}>
              {archetype.label}
            </option>
          ))}
        </select>
        <Button
          aria-label={`Randomize ${label.toLowerCase()}`}
          icon={<Shuffle size={18} strokeWidth={2.25} />}
          onClick={onRandomize}
        />
      </div>
    </div>
  );
}
