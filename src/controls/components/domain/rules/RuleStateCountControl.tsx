import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { RuleStateCountControlView } from './RuleStateCountControlView';

export function RuleStateCountControl() {
  const stateCount = useInstrumentStore((state) => state.rule.stateCount);
  const setRuleStateCount = useInstrumentStore(
    (state) => state.setRuleStateCount,
  );

  return (
    <RuleStateCountControlView
      ariaLabel="Rule states"
      stateCount={stateCount}
      onChange={setRuleStateCount}
    />
  );
}
