import {
  VISUAL_FAMILY_STRATEGIES,
  type VisualFamilyStrategyId,
} from '../../../../constants/visualPresets';

export function formatVisualGenerationContext(
  strategy: VisualFamilyStrategyId,
) {
  return `Active: ${formatVisualStrategy(strategy)}`;
}

export function formatVisualStrategy(strategy: VisualFamilyStrategyId) {
  const label = VISUAL_FAMILY_STRATEGIES.find(
    (option) => option.id === strategy,
  )?.label ?? strategy;

  return label;
}
