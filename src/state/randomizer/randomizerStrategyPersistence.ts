import {
  isRuleRandomizerMode,
  type RuleRandomizerMode,
} from '../../simulation/rules/ruleRandomizerContract';

type StyleOption<TStyleId extends string> = {
  id: TStyleId;
};

export function normalizeRandomizerFocus<TFocus extends string>(
  value: unknown,
  focusIds: readonly TFocus[],
  fallback: TFocus,
): TFocus {
  return focusIds.find((focusId) => focusId === value) ?? fallback;
}

export function normalizeRandomizerPreference(
  value: unknown,
  fallback: boolean,
): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

export function normalizeRuleRandomizerStrategy(
  value: unknown,
  fallback: RuleRandomizerMode,
): RuleRandomizerMode {
  return isRuleRandomizerMode(value) ? value : fallback;
}

export function normalizeRandomizerStyle<
  TStyleId extends string,
>(
  value: unknown,
  options: readonly StyleOption<TStyleId>[],
  fallback: 'any' | TStyleId,
): 'any' | TStyleId {
  if (value === 'any') {
    return value;
  }

  return options.find((option) => option.id === value)?.id
    ?? fallback;
}
