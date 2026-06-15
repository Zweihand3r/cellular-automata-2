import { Shuffle } from 'lucide-react';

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
        <select
          className="visual-select age-archetype-select"
          aria-label={ariaLabel}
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

        <button
          type="button"
          className="icon-button"
          aria-label={buttonLabel}
          data-tooltip={buttonLabel}
          title={buttonLabel}
          onClick={onRandomize}
        >
          <Shuffle size={18} strokeWidth={2.25} />
        </button>
      </div>
    </div>
  );
}
