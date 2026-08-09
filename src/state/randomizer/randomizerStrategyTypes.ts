import type {
  AgeGradientStyleId,
  LifecycleGradientStyleId,
  RefractoryGradientStyleId,
} from '../../constants/visualPresets';
import type {
  RuleRandomizerMode,
} from '../../simulation/rules/ruleRandomizerContract';

export type InstrumentRandomizerFocus = 'any' | 'structured';
export type AgeGradientStyleSelection = 'any' | AgeGradientStyleId;
export type LifecycleGradientStyleSelection =
  | 'any'
  | LifecycleGradientStyleId;
export type RefractoryGradientStyleSelection =
  | 'any'
  | RefractoryGradientStyleId;

export type SharedRandomizerStrategies = {
  ageGradient: AgeGradientStyleSelection;
  instrument: InstrumentRandomizerFocus;
  lifecycleGradient: LifecycleGradientStyleSelection;
  refractoryGradient: RefractoryGradientStyleSelection;
  rule: RuleRandomizerMode;
};
