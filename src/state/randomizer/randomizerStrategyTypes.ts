import type {
  LayerGradientStyleId,
  VisualFamilyStrategyId,
} from '../../constants/visualPresets';
import type {
  RuleRandomizerMode,
} from '../../simulation/rules/ruleRandomizerContract';

// Global randomizer strategies. Random draws the rule, seed, and visuals
// independently from everything. Forms (Structured, Kaleidoscope, Organic)
// arrange seeds, regions, and visuals and leave the rule open, except
// Regions, which arranges two rules as a pairing (only Corona so far) and
// turns regions on for its rolls; Patterns
// (Maze, Bloom, Circuit, Traces, Islands, Waves, Geometric) aim every
// unlocked section at one kind of behaviour. Focus selects and Any's shares both read these
// groups. 2D and Volume keep separate lists; Volume has the three Forms and
// the Crystal, Bursts, and Fractals Patterns, each its own focus with
// Volume's own pools.
export type RandomizerFocusGroup = 'form' | 'pattern';
export const INSTRUMENT_RANDOMIZER_FOCUS_GROUPS = {
  form: ['structured', 'kaleidoscope', 'organic', 'regions'],
  pattern: ['maze', 'bloom', 'circuit', 'traces', 'islands', 'waves', 'geometric'],
} as const satisfies Record<RandomizerFocusGroup, readonly string[]>;
export const INSTRUMENT_RANDOMIZER_FOCUS_IDS = [
  'random',
  ...INSTRUMENT_RANDOMIZER_FOCUS_GROUPS.form,
  ...INSTRUMENT_RANDOMIZER_FOCUS_GROUPS.pattern,
] as const;
export const VOLUME_RANDOMIZER_FOCUS_GROUPS = {
  form: ['structured', 'kaleidoscope', 'organic'],
  pattern: ['crystal', 'bursts', 'fractals'],
} as const satisfies Record<RandomizerFocusGroup, readonly string[]>;
export const VOLUME_RANDOMIZER_FOCUS_IDS = [
  'random',
  ...VOLUME_RANDOMIZER_FOCUS_GROUPS.form,
  ...VOLUME_RANDOMIZER_FOCUS_GROUPS.pattern,
] as const;

export type InstrumentRandomizerFocus =
  (typeof INSTRUMENT_RANDOMIZER_FOCUS_IDS)[number];
export type VolumeRandomizerFocus =
  (typeof VOLUME_RANDOMIZER_FOCUS_IDS)[number];
// 2D rule rolls read their config by role: a focus's own, or a Regions
// pairing's other roles. Corona's Region A uses the Regions focus's own and,
// on a share of rolls, the boiling one; Region B uses the outside one.
export type InstrumentRuleRollRole =
  | InstrumentRandomizerFocus
  | 'corona-boiling'
  | 'corona-outside';
// Both Focus selectors also offer Any, which picks one of the focuses above
// for each Randomize.
export const INSTRUMENT_RANDOMIZER_FOCUS_SELECTIONS = [
  'any',
  ...INSTRUMENT_RANDOMIZER_FOCUS_IDS,
] as const;
export type InstrumentRandomizerFocusSelection =
  (typeof INSTRUMENT_RANDOMIZER_FOCUS_SELECTIONS)[number];
export const VOLUME_RANDOMIZER_FOCUS_SELECTIONS = [
  'any',
  ...VOLUME_RANDOMIZER_FOCUS_IDS,
] as const;
export type VolumeRandomizerFocusSelection =
  (typeof VOLUME_RANDOMIZER_FOCUS_SELECTIONS)[number];
export type AgeGradientStyleSelection = 'any' | LayerGradientStyleId;
export type VisualFamilyStrategySelection =
  | 'any'
  | VisualFamilyStrategyId;

export type SharedRandomizerStrategies = {
  ageGradient: AgeGradientStyleSelection;
  rule: RuleRandomizerMode;
};
