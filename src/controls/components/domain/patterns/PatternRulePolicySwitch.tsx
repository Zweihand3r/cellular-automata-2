import { usePatternCatalogueStore } from '../../../../state/usePatternCatalogueStore';
import { Switch } from '../../ui/Switch';

export function PatternRulePolicySwitch({
  label = 'Use pattern rule when applying',
}: {
  label?: string;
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
      onChange={(checked) => setPolicy(
        checked ? 'documented' : 'current',
      )}
    />
  );
}
