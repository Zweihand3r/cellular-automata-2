import { useRandomizerStore } from '../../state/useRandomizerStore';
import {
  ButtonGroup,
  ButtonGroupToggle,
} from './ButtonGroup';
import './SeedLockBehaviorControl.css';

export function SeedLockBehaviorControl() {
  const seedLockBehavior = useRandomizerStore(
    (state) => state.seedLockBehavior,
  );
  const setSeedLockBehavior = useRandomizerStore(
    (state) => state.setSeedLockBehavior,
  );

  return (
    <div className="seed-lock-behavior-control">
      <span>When locked</span>
      <ButtonGroup
        ariaLabel="Locked seed behavior"
        className="seed-lock-behavior-options"
        sizing="content"
      >
        <ButtonGroupToggle
          pressed={seedLockBehavior === 'keep-grid'}
          onToggle={() => setSeedLockBehavior('keep-grid')}
        >
          Keep grid
        </ButtonGroupToggle>
        <ButtonGroupToggle
          pressed={seedLockBehavior === 'reapply'}
          onToggle={() => setSeedLockBehavior('reapply')}
        >
          Reapply seed
        </ButtonGroupToggle>
      </ButtonGroup>
    </div>
  );
}
