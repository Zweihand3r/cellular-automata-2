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

export const RULE_SPLIT_SHAPE_CENTER_MIN = 0;
export const RULE_SPLIT_SHAPE_CENTER_MAX = 1;
export const RULE_SPLIT_SHAPE_SIZE_MIN = 0.01;
export const RULE_SPLIT_SHAPE_SIZE_MAX = 2;

export const RULE_SPLIT_ANALYTIC_SHAPES = [
  'line',
  'band',
  'ellipse',
  'rectangle',
  'diamond',
] as const;

export type RuleSplitAnalyticShape =
  typeof RULE_SPLIT_ANALYTIC_SHAPES[number];

type RuleSplitAnalyticSelectorBase = {
  inverted: boolean;
  kind: 'analytic';
  shape: RuleSplitAnalyticShape;
};

export type RuleSplitAnalyticLineSelector = RuleSplitAnalyticSelectorBase & {
  angleDegrees: number;
  position: number;
  shape: 'line';
};

export type RuleSplitAnalyticBandSelector = RuleSplitAnalyticSelectorBase & {
  angleDegrees: number;
  position: number;
  shape: 'band';
  width: number;
};

export type RuleSplitAnalyticAreaShape =
  | 'ellipse'
  | 'rectangle'
  | 'diamond';

export type RuleSplitAnalyticAreaSelector = RuleSplitAnalyticSelectorBase & {
  centerX: number;
  centerY: number;
  height: number;
  shape: RuleSplitAnalyticAreaShape;
  width: number;
};

export type RuleSplitSelector =
  | RuleSplitAnalyticLineSelector
  | RuleSplitAnalyticBandSelector
  | RuleSplitAnalyticAreaSelector;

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
  inverted = false,
  position,
}: {
  angleDegrees: number;
  inverted?: boolean;
  position: number;
}): RuleSplitAnalyticLineSelector {
  return {
    angleDegrees: clamp(
      angleDegrees,
      RULE_SPLIT_LINE_ANGLE_MIN,
      RULE_SPLIT_LINE_ANGLE_MAX,
    ),
    inverted,
    kind: 'analytic',
    position: clamp(
      position,
      RULE_SPLIT_LINE_POSITION_MIN,
      RULE_SPLIT_LINE_POSITION_MAX,
    ),
    shape: 'line',
  };
}

export function createRuleSplitAnalyticBandSelector({
  angleDegrees,
  inverted = false,
  position,
  width,
}: {
  angleDegrees: number;
  inverted?: boolean;
  position: number;
  width: number;
}): RuleSplitAnalyticBandSelector {
  return {
    angleDegrees: clamp(
      angleDegrees,
      RULE_SPLIT_LINE_ANGLE_MIN,
      RULE_SPLIT_LINE_ANGLE_MAX,
    ),
    inverted,
    kind: 'analytic',
    position: clamp(
      position,
      RULE_SPLIT_LINE_POSITION_MIN,
      RULE_SPLIT_LINE_POSITION_MAX,
    ),
    shape: 'band',
    width: normalizeRuleSplitShapeSize(width),
  };
}

export function createRuleSplitAnalyticAreaSelector({
  centerX,
  centerY,
  height,
  inverted = false,
  shape,
  width,
}: {
  centerX: number;
  centerY: number;
  height: number;
  inverted?: boolean;
  shape: RuleSplitAnalyticAreaShape;
  width: number;
}): RuleSplitAnalyticAreaSelector {
  return {
    centerX: normalizeRuleSplitShapeCenter(centerX),
    centerY: normalizeRuleSplitShapeCenter(centerY),
    height: normalizeRuleSplitShapeSize(height),
    inverted,
    kind: 'analytic',
    shape,
    width: normalizeRuleSplitShapeSize(width),
  };
}

export function createDefaultRuleSplitSelector(
  shape: RuleSplitAnalyticShape,
  inverted = false,
): RuleSplitSelector {
  if (shape === 'line') {
    return createRuleSplitAnalyticLineSelector({
      angleDegrees: 90,
      inverted,
      position: 0,
    });
  }

  if (shape === 'band') {
    return createRuleSplitAnalyticBandSelector({
      angleDegrees: 90,
      inverted,
      position: 0,
      width: 0.25,
    });
  }

  return createRuleSplitAnalyticAreaSelector({
    centerX: 0.5,
    centerY: 0.5,
    height: 0.5,
    inverted,
    shape,
    width: 0.5,
  });
}

export function getRuleSplitLineNormal(
  selector: RuleSplitAnalyticLineSelector | RuleSplitAnalyticBandSelector,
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
    selector: cloneRuleSplitSelector(settings.selector),
    secondaryRule: createRuleSplitTransition(settings.secondaryRule),
    secondaryRulePresetSource: settings.secondaryRulePresetSource
      ? { ...settings.secondaryRulePresetSource }
      : null,
  };
}

export function cloneRuleSplitSelector(
  selector: RuleSplitSelector,
): RuleSplitSelector {
  if (selector.shape === 'line') {
    return createRuleSplitAnalyticLineSelector(selector);
  }

  if (selector.shape === 'band') {
    return createRuleSplitAnalyticBandSelector(selector);
  }

  return createRuleSplitAnalyticAreaSelector(selector);
}

function normalizeRuleSplitShapeCenter(value: number) {
  return clamp(
    value,
    RULE_SPLIT_SHAPE_CENTER_MIN,
    RULE_SPLIT_SHAPE_CENTER_MAX,
  );
}

function normalizeRuleSplitShapeSize(value: number) {
  return clamp(
    value,
    RULE_SPLIT_SHAPE_SIZE_MIN,
    RULE_SPLIT_SHAPE_SIZE_MAX,
  );
}
