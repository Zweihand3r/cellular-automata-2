import type { EngineRuleSplitSettings } from './engineTypes';

export function usesRegionalRuleStateCount(
  primaryStateCount: number,
  settings: EngineRuleSplitSettings,
) {
  return settings.enabled
    && settings.secondaryRuleMasks.stateCount !== primaryStateCount;
}
