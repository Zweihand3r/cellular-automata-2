import { getRuleCatalogEntries } from './rulePresets';
import { createRulePresetSource } from '../simulation/rules/ruleCatalog';
import {
  createRuleSplitAnalyticLineSelector,
  createRuleSplitTransition,
  type RuleSplitSettings,
} from '../simulation/rules/ruleSplit';

const DEFAULT_SECONDARY_RULE =
  getRuleCatalogEntries('moore8').find((entry) => entry.id === 'high-life')
  ?? getRuleCatalogEntries('moore8')[0];

if (!DEFAULT_SECONDARY_RULE) {
  throw new Error('The rule split requires at least one Moore 8 preset.');
}

export const DEFAULT_RULE_SPLIT_SETTINGS: RuleSplitSettings = {
  boundary: 'mutual',
  enabled: false,
  selector: createRuleSplitAnalyticLineSelector({
    angleDegrees: 90,
    inverted: false,
    position: 0,
  }),
  secondaryRule: createRuleSplitTransition(DEFAULT_SECONDARY_RULE),
  secondaryRulePresetSource: createRulePresetSource(DEFAULT_SECONDARY_RULE),
};
