import {
  getRuleNeighborhoodId,
} from '../../../simulation/rules/ruleNeighborhood';
import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { RandomizerSectionShell } from '../../components/domain/randomizer/RandomizerSectionShell';
import {
  REGION_LAYOUT_LABELS,
} from '../../components/domain/regions/regionLayoutOptions';
import {
  findDisplayedRulePreset,
} from '../../components/domain/rules/ruleControlOptions';
import { RandomizerFieldLock } from './RandomizerFieldLock';

export function RandomizerRegionsSection() {
  const ruleNeighborhoodMask = useInstrumentStore(
    (state) => state.ruleNeighborhoodMask,
  );
  const ruleSplit = useInstrumentStore((state) => state.ruleSplit);
  const neighborhoodId = getRuleNeighborhoodId(ruleNeighborhoodMask);
  const rule = ruleSplit.secondaryRule;
  const displayedPreset = findDisplayedRulePreset(
    rule,
    neighborhoodId,
    ruleSplit.secondaryRulePresetSource,
  );

  return (
    <RandomizerSectionShell
      sectionId="randomizer-regions"
      title="Regions"
    >
      <RandomizerFieldLock
        lockTarget="regionLayout"
        title="Region layout"
        value={REGION_LAYOUT_LABELS[ruleSplit.selector.layout]}
      />
      <RandomizerFieldLock
        lockTarget="regionBRule"
        title="Region B rule"
        value={displayedPreset?.name ?? 'Custom'}
      />
    </RandomizerSectionShell>
  );
}
