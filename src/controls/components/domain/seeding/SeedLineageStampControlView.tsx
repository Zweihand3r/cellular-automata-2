import {
  ButtonGroup,
  ButtonGroupToggle,
} from '../../ui/ButtonGroup';
import './SeedLineageStampControlView.css';

export function SeedLineageStampControlView({
  disabled,
  label,
  mode,
  onModeChange,
}: {
  disabled: boolean;
  label: string;
  mode: 'all' | 'selected';
  onModeChange: (mode: 'all' | 'selected') => void;
}) {
  return (
    <div className="seed-lineage-stamp-control">
      <span>{label}</span>
      <ButtonGroup
        ariaLabel={`${label} options`}
        sizing="content"
      >
        <ButtonGroupToggle
          disabled={disabled}
          pressed={mode === 'all'}
          onToggle={() => onModeChange('all')}
        >
          All
        </ButtonGroupToggle>
        <ButtonGroupToggle
          disabled={disabled}
          pressed={mode === 'selected'}
          onToggle={() => onModeChange('selected')}
        >
          Selected
        </ButtonGroupToggle>
      </ButtonGroup>
    </div>
  );
}
