import type { EngineRuleSplitSettings } from './engineTypes';
import {
  getRuleSplitSelectorShaderKind,
  type RuleSplitSelectorShaderKind,
} from '../shaders/ruleSplitSelector';

export type RegionalRuleStateCountSelectorKind =
  | 'none'
  | RuleSplitSelectorShaderKind;

export function usesRegionalRuleStateCount(
  primaryStateCount: number,
  settings: EngineRuleSplitSettings,
) {
  return settings.enabled
    && settings.secondaryRuleMasks.stateCount !== primaryStateCount;
}

export function getRegionalRuleStateCountSelectorKind(
  primaryStateCount: number,
  settings: EngineRuleSplitSettings,
): RegionalRuleStateCountSelectorKind {
  return usesRegionalRuleStateCount(primaryStateCount, settings)
    ? getRuleSplitSelectorShaderKind(settings.selector)
    : 'none';
}
