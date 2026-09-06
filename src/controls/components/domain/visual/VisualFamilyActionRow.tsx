import { Shuffle } from 'lucide-react';
import type { ReactNode } from 'react';
import { VISUAL_FAMILY_STRATEGIES } from '../../../../constants/visualPresets';
import type {
  VisualFamilyStrategySelection,
} from '../../../../state/randomizer/randomizerStrategyTypes';
import { Button } from '../../ui/Button';
import { Select } from '../../ui/select/Select';
import './VisualFamilyActionRow.css';

const visualFamilyOptions = [
  { label: 'Any', value: 'any' as const },
  ...VISUAL_FAMILY_STRATEGIES.map((strategy) => ({
    label: strategy.label,
    value: strategy.id,
  })),
];

export type VisualFamilyActionRowProps = {
  value: VisualFamilyStrategySelection;
  onChange: (value: VisualFamilyStrategySelection) => void;
  onEditorOpen: () => void;
  onRandomize: () => void;
  presetMenu: ReactNode;
};

export function VisualFamilyActionRow({
  value,
  onChange,
  onEditorOpen,
  onRandomize,
  presetMenu,
}: VisualFamilyActionRowProps) {
  const selectedLabel = value === 'any'
    ? 'Any'
    : VISUAL_FAMILY_STRATEGIES.find(
      (strategy) => strategy.id === value,
    )?.label ?? value;

  return (
    <div className="visual-family-action-row">
      <div
        aria-label="Randomize visual style"
        className="visual-family-action-group"
        role="group"
      >
        <Select<VisualFamilyStrategySelection>
          ariaLabel="Visual style"
          options={visualFamilyOptions}
          triggerLabel={selectedLabel}
          value={value}
          onChange={onChange}
        />
        <Button
          aria-label="Randomize visual style"
          icon={<Shuffle size={18} strokeWidth={2.25} />}
          title="Randomize visual style"
          onClick={onRandomize}
        />
      </div>

      <div className="visual-family-editor-group">
        <Button fullWidth onClick={onEditorOpen}>Visual editor</Button>
        {presetMenu}
      </div>
    </div>
  );
}
