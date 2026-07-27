import { useRandomizerStore } from '../../../../state/useRandomizerStore';
import {
  ButtonGroup,
  ButtonGroupToggle,
} from '../../ui/ButtonGroup';
import './SeedLockBehaviorControl.css';

export function SeedLockBehaviorControl() {
  const seedLockBehavior = useRandomizerStore(
    (state) => state.seedLockBehavior,
  );
  const setSeedLockBehavior = useRandomizerStore(
    (state) => state.setSeedLockBehavior,
  );

  return (
    <SeedLockBehaviorControlView
      keepValue="keep-grid"
      keepLabel="Keep grid"
      reapplyLabel="Reapply seed"
      value={seedLockBehavior}
      onChange={(behavior) => {
        if (behavior !== 'keep-volume') {
          setSeedLockBehavior(behavior);
        }
      }}
    />
  );
}

export function SeedLockBehaviorControlView({
  keepValue,
  keepLabel,
  reapplyLabel,
  value,
  onChange,
}: {
  keepValue: 'keep-grid' | 'keep-volume';
  keepLabel: string;
  reapplyLabel: string;
  value: 'keep-grid' | 'keep-volume' | 'reapply';
  onChange: (value: 'keep-grid' | 'keep-volume' | 'reapply') => void;
}) {
  return (
    <div className="seed-lock-behavior-control">
      <span>When locked</span>
      <ButtonGroup
        ariaLabel="Locked seed behavior"
        className="seed-lock-behavior-options"
        sizing="content"
      >
        <ButtonGroupToggle
          pressed={value === keepValue}
          onToggle={() => onChange(keepValue)}
        >
          {keepLabel}
        </ButtonGroupToggle>
        <ButtonGroupToggle
          pressed={value === 'reapply'}
          onToggle={() => onChange('reapply')}
        >
          {reapplyLabel}
        </ButtonGroupToggle>
      </ButtonGroup>
    </div>
  );
}
