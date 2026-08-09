import {
  isRuleRandomizerMode,
  type RuleRandomizerMode,
} from '../../simulation/rules/ruleRandomizerContract';
import type {
  InstrumentRandomizerFocus,
} from './randomizerStrategyTypes';

type StyleOption<TStyleId extends string> = {
  id: TStyleId;
};

export function normalizeInstrumentRandomizerFocus(
  value: unknown,
): InstrumentRandomizerFocus {
  return value === 'structured' ? value : 'any';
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
