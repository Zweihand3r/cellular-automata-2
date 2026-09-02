import type {
  AgeGradientStyleId,
  VisualFamilyStrategyId,
} from '../../constants/visualPresets';
import type {
  RuleRandomizerMode,
} from '../../simulation/rules/ruleRandomizerContract';

export type InstrumentRandomizerFocus = 'any' | 'structured';
export type AgeGradientStyleSelection = 'any' | AgeGradientStyleId;
export type VisualFamilyStrategySelection =
  | 'any'
  | VisualFamilyStrategyId;

export type SharedRandomizerStrategies = {
  ageGradient: AgeGradientStyleSelection;
  instrument: InstrumentRandomizerFocus;
  rule: RuleRandomizerMode;
};
