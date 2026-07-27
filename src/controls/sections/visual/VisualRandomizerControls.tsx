import { Shuffle } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Select } from '../../components/ui/Select';
import './VisualRandomizerControls.css';

export type VisualRandomizerOption = {
  id: string;
  label: string;
};

export type VisualRandomizerControlsProps<TValue extends string> = {
  ariaLabel: string;
  buttonLabel: string;
  options: VisualRandomizerOption[];
  value: TValue;
  onChange: (value: TValue) => void;
  onRandomize: () => void;
};

export function VisualRandomizerControls<TValue extends string>({
  ariaLabel,
  buttonLabel,
  options,
  value,
  onChange,
  onRandomize,
}: VisualRandomizerControlsProps<TValue>) {
  return (
    <div className="visual-randomizer-row">
      <span>Randomize</span>

      <div className="visual-randomizer-controls">
        <Select
          ariaLabel={ariaLabel}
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
          aria-label={buttonLabel}
          icon={<Shuffle size={18} strokeWidth={2.25} />}
          onClick={onRandomize}
        />
      </div>
    </div>
  );
}
