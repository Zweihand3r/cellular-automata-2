import type { RulePresetSource } from './ruleCatalog';
import type { RuleNeighborCount } from './ruleTypes';
import type { StandardRuleNeighborhoodId } from './ruleNeighborhood';
import { normalizeRuleStateCount } from './ruleStateCount';
import { clamp } from '../../utilities/numberUtils';

export type RuleSplitBoundary = 'mutual' | 'isolated';

export const RULE_SPLIT_LINE_ANGLE_MIN = 0;
export const RULE_SPLIT_LINE_ANGLE_MAX = 180;
export const RULE_SPLIT_LINE_POSITION_MIN = -1;
export const RULE_SPLIT_LINE_POSITION_MAX = 1;

export type RuleSplitAnalyticLineSelector = {
  angleDegrees: number;
  kind: 'analytic';
  position: number;
  shape: 'line';
};

export type RuleSplitSelector = RuleSplitAnalyticLineSelector;

export type RuleSplitTransition = {
  birth: RuleNeighborCount[];
  id: string;
  name: string;
  stateCount: number;
  survival: RuleNeighborCount[];
};

export type RuleSplitSettings = {
  boundary: RuleSplitBoundary;
  enabled: boolean;
  selector: RuleSplitSelector;
  secondaryRule: RuleSplitTransition;
  secondaryRulePresetSource:
    | RulePresetSource<StandardRuleNeighborhoodId>
    | null;
};

export function createRuleSplitAnalyticLineSelector({
  angleDegrees,
  position,
}: {
  angleDegrees: number;
  position: number;
}): RuleSplitAnalyticLineSelector {
  return {
    angleDegrees: clamp(
      angleDegrees,
      RULE_SPLIT_LINE_ANGLE_MIN,
      RULE_SPLIT_LINE_ANGLE_MAX,
    ),
    kind: 'analytic',
    position: clamp(
      position,
      RULE_SPLIT_LINE_POSITION_MIN,
      RULE_SPLIT_LINE_POSITION_MAX,
    ),
    shape: 'line',
  };
}

export function getRuleSplitLineNormal(
  selector: RuleSplitAnalyticLineSelector,
): readonly [x: number, y: number] {
  const radians = selector.angleDegrees * Math.PI / 180;

  return [Math.sin(radians), Math.cos(radians)];
}

export function getMaximumActiveRuleStateCount(
  primaryStateCount: number,
  settings: Pick<RuleSplitSettings, 'enabled' | 'secondaryRule'>,
) {
  const normalizedPrimaryStateCount = normalizeRuleStateCount(
    primaryStateCount,
  );

  return settings.enabled
    ? Math.max(
        normalizedPrimaryStateCount,
        normalizeRuleStateCount(settings.secondaryRule.stateCount),
      )
    : normalizedPrimaryStateCount;
}

export function createRuleSplitTransition(
  rule: {
    birth: readonly number[];
    id: string;
    name: string;
    stateCount: number;
    survival: readonly number[];
  },
): RuleSplitTransition {
  return {
    birth: [...rule.birth] as RuleNeighborCount[],
    id: rule.id,
    name: rule.name,
    stateCount: normalizeRuleStateCount(rule.stateCount),
    survival: [...rule.survival] as RuleNeighborCount[],
  };
}

export function cloneRuleSplitSettings(
  settings: RuleSplitSettings,
): RuleSplitSettings {
  return {
    boundary: settings.boundary,
    enabled: settings.enabled,
    selector: createRuleSplitAnalyticLineSelector(settings.selector),
    secondaryRule: createRuleSplitTransition(settings.secondaryRule),
    secondaryRulePresetSource: settings.secondaryRulePresetSource
      ? { ...settings.secondaryRulePresetSource }
      : null,
  };
}
