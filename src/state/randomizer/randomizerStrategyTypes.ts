import type {
  AgeGradientStyleId,
  VisualFamilyStrategyId,
} from '../../constants/visualPresets';
import type {
  RuleRandomizerMode,
} from '../../simulation/rules/ruleRandomizerContract';

// Global randomizer strategies. Random is the broad roll; the others shape
// every unlocked section toward one family of behaviour. 2D and Volume keep
// separate lists: Maze, Bloom, Circuit, Traces, Domains, and Waves are 2D
// only, Structured is Volume only.
export const INSTRUMENT_RANDOMIZER_FOCUS_IDS = [
  'random',
  'maze',
  'bloom',
  'circuit',
  'traces',
  'domains',
  'waves',
] as const;
export const VOLUME_RANDOMIZER_FOCUS_IDS = [
  'random',
  'structured',
] as const;

export type InstrumentRandomizerFocus =
  (typeof INSTRUMENT_RANDOMIZER_FOCUS_IDS)[number];
export type VolumeRandomizerFocus =
  (typeof VOLUME_RANDOMIZER_FOCUS_IDS)[number];
// The 2D Focus selector also offers Any, which picks one of the focuses
// above for each Randomize.
export const INSTRUMENT_RANDOMIZER_FOCUS_SELECTIONS = [
  'any',
  ...INSTRUMENT_RANDOMIZER_FOCUS_IDS,
] as const;
export type InstrumentRandomizerFocusSelection =
  (typeof INSTRUMENT_RANDOMIZER_FOCUS_SELECTIONS)[number];
export type AgeGradientStyleSelection = 'any' | AgeGradientStyleId;
export type VisualFamilyStrategySelection =
  | 'any'
  | VisualFamilyStrategyId;

export type SharedRandomizerStrategies = {
  ageGradient: AgeGradientStyleSelection;
  rule: RuleRandomizerMode;
};
