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
// Regions, which arranges two rules as a pairing and turns regions on for
// its rolls; Patterns (Maze, Bloom, Circuit, Traces, Islands, Waves,
// Geometric, Worms, Microbes, Specimens) aim every unlocked section at one
// kind of behaviour. Specimens stages a hand-picked catalogue pattern on its
// own rule. Focus selects and
// Any's shares both read these groups. 2D and Volume keep separate lists; Volume has the three Forms and
// the Crystal, Bursts, and Fractals Patterns, each its own focus with
// Volume's own pools.
export type RandomizerFocusGroup = 'form' | 'pattern';
export const INSTRUMENT_RANDOMIZER_FOCUS_GROUPS = {
  form: ['structured', 'kaleidoscope', 'organic', 'regions'],
  pattern: [
    'maze', 'bloom', 'circuit', 'traces', 'islands', 'waves', 'geometric', 'worms',
    'microbes', 'specimens',
  ],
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
// Regions focus pairings: two rule roles across one layout. Global Regions
// rolls pick one by `regionPairing.weights`; the Regions section's Pairing
// selector steers only its own shuffle.
export const REGION_PAIRING_IDS = [
  'corona', 'rivers', 'coast', 'mirror', 'mandala',
] as const;
export type RegionPairingId = (typeof REGION_PAIRING_IDS)[number];
export type RegionPairingSelection = 'any' | RegionPairingId;
// 2D rule rolls read their config by role: a focus's own, or a Regions
// pairing's. Corona's Region A uses the Regions focus's own and, on a share
// of rolls, the boiling one; Region B uses the outside one. Rivers' Region A
// is a river (or, on a share of rolls, lava) and Region B its outside;
// Coast's are solid land and the sea. Mirror's Region A is a binary life-like
// rule; its Region B is derived, not rolled (`outsideRole: 'opposite'`).
// Mandala's are Geometric rules, Region B a listed partner of Region A's.
export type InstrumentRuleRollRole =
  | InstrumentRandomizerFocus
  | 'corona-boiling'
  | 'corona-outside'
  | 'rivers-inside'
  | 'rivers-lava'
  | 'rivers-outside'
  | 'coast-land'
  | 'coast-sea'
  | 'mirror-inside'
  | 'mandala-inside'
  | 'mandala-outside';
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
