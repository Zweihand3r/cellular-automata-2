import {
  usePatternCatalogueStore,
  type PatternRulePolicy,
} from '../../../../state/usePatternCatalogueStore';
import { Switch } from '../../ui/Switch';

export function PatternRulePolicySwitch({
  label = 'Use pattern rule when applying',
  onPolicyChange,
}: {
  label?: string;
  onPolicyChange?: (policy: PatternRulePolicy) => void;
}) {
  const policy = usePatternCatalogueStore(
    (state) => state.patternRulePolicy,
  );
  const setPolicy = usePatternCatalogueStore(
    (state) => state.setPatternRulePolicy,
  );

  return (
    <Switch
      checked={policy === 'documented'}
      label={label}
      onChange={(checked) => {
        const nextPolicy = checked ? 'documented' : 'current';

        setPolicy(nextPolicy);
        onPolicyChange?.(nextPolicy);
      }}
    />
  );
}
