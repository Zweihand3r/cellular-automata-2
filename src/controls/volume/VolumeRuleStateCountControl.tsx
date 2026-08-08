import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { RuleStateCountControlView } from '../components/domain/rules/RuleStateCountControlView';

export function VolumeRuleStateCountControl() {
  const stateCount = useVolumeInstrumentStore((state) => state.stateCount);
  const setStateCount = useVolumeInstrumentStore(
    (state) => state.setStateCount,
  );
  return (
    <RuleStateCountControlView
      ariaLabel="Volume rule states"
      stateCount={stateCount}
      onChange={setStateCount}
    />
  );
}
