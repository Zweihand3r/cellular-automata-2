import type {
  AgeGradientStyleId,
  LifecycleGradientStyleId,
  VisualFamilyArchetypeId,
} from '../../constants/visualPresets';
import type {
  RuleRandomizerMode,
} from '../../simulation/rules/ruleRandomizerContract';

export type InstrumentRandomizerFocus = 'any' | 'structured';
export type AgeGradientStyleSelection = 'any' | AgeGradientStyleId;
export type LifecycleGradientStyleSelection =
  | 'any'
  | LifecycleGradientStyleId;
export type VisualFamilyArchetypeSelection =
  | 'any'
  | VisualFamilyArchetypeId;

export type SharedRandomizerStrategies = {
  ageGradient: AgeGradientStyleSelection;
  instrument: InstrumentRandomizerFocus;
  rule: RuleRandomizerMode;
};
