import { MOORE8_RULE_PRESETS } from '../../../../constants/rulePresets';
import {
  matchesRule,
  type Moore8Rule,
} from '../../../../simulation/rules/moore8Rule';
import {
  RULE_NEIGHBORHOODS,
  type RuleNeighborhoodId,
} from '../../../../simulation/rules/ruleNeighborhood';

export const CUSTOM_RULE_PRESET_VALUE = 'custom';

export const RULE_PRESET_OPTIONS = [
  ...MOORE8_RULE_PRESETS.map((preset) => ({
    label: preset.name,
    value: preset.id,
  })),
  {
    disabled: true,
    label: 'Custom',
    value: CUSTOM_RULE_PRESET_VALUE,
  },
];

export const RULE_NEIGHBORHOOD_OPTIONS = RULE_NEIGHBORHOODS.map(
  (neighborhood) => ({
    label: neighborhood.label,
    value: neighborhood.id,
  }),
);

export const RULE_NEIGHBORHOOD_SHORT_LABELS = Object.fromEntries(
  RULE_NEIGHBORHOODS.map((neighborhood) => [
    neighborhood.id,
    neighborhood.notationLabel,
  ]),
) as Record<RuleNeighborhoodId, string>;

export function findMatchingRulePreset(rule: Moore8Rule) {
  return MOORE8_RULE_PRESETS.find((preset) => matchesRule(rule, preset));
}

export function getRulePreset(presetId: string) {
  return MOORE8_RULE_PRESETS.find((preset) => preset.id === presetId);
}
