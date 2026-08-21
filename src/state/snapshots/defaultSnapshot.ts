import {
  DEFAULT_BACKGROUND_COLOR,
  DEFAULT_EXPERIMENTAL_GLOW_RADIUS,
  DEFAULT_MONO_COLOR,
  DEFAULT_REFRACTORY_ALIVE_COLOR,
  DEFAULT_REFRACTORY_GRADIENT_STOPS,
  DEFAULT_SHADING_MODE,
} from '../../constants/visualPresets';
import {
  DEFAULT_BURST_STEPS,
  DEFAULT_PLANET_ATMOSPHERE_MODE,
  DEFAULT_PLANET_MAP_WIDTH,
  DEFAULT_PLANET_PROJECTION,
  DEFAULT_PLANET_SPIN_RPM,
  DEFAULT_SPEED_STEPS_PER_SECOND,
  DEFAULT_WRAP_GRID,
} from '../../constants/defaults';
import { DEFAULT_DISPLAY_MODE } from '../../constants/displayModes';
import {
  DEFAULT_BRUSH_AGE_STEP,
  DEFAULT_BRUSH_DECAY_STEP,
  DEFAULT_BRUSH_REFRACTORY_STATE,
  DEFAULT_BRUSH_STAMP_MODE,
} from '../../constants/brushOptions';
import { DEFAULT_LINEAGES } from '../../constants/lineages';
import {
  DEFAULT_MOORE8_RULE,
  findMatchingRuleCatalogEntry,
} from '../../constants/rulePresets';
import { DEFAULT_SEED_LINEAGE_STAMP_MODE } from '../../constants/seedOptions';
import { DEFAULT_CUSTOM_BRUSH_SETTINGS } from '../../simulation/brush/brushMasks';
import {
  DEFAULT_FIXED_PATTERN_SELECTION,
  normalizeFixedPatternSelection,
} from '../../simulation/patterns/fixedPattern';
import { DEFAULT_SEED_SETTINGS } from '../../simulation/seeding/seedPatterns';
import { INITIAL_SEED_REGION } from '../../simulation/seeding/seedRegion';
import type { SeedParameterValues } from '../../simulation/seeding/seedTypes';
import { createRulePresetSource } from '../../simulation/rules/ruleCatalog';
import {
  createRuleNeighborhoodMask,
  createRuleNeighborhoodPresetMask,
  DEFAULT_RULE_NEIGHBORHOOD,
  getRuleNeighborhoodId,
  isStandardRuleNeighborhoodId,
} from '../../simulation/rules/ruleNeighborhood';
import {
  getRefractoryStateCount,
  normalizeRuleStateCount,
} from '../../simulation/rules/ruleStateCount';
import { clampInteger } from '../../utilities/numberUtils';
import {
  INSTRUMENT_SNAPSHOT_VERSION,
  type FlatInstrumentSnapshot,
  type InstrumentSnapshotGradientStop,
  type PartialFlatInstrumentSnapshot,
  type PartialFlatInstrumentSnapshotState,
} from './snapshotTypes';

const DEFAULT_AGE_GRADIENT_STOPS: InstrumentSnapshotGradientStop[] = [
  [DEFAULT_BACKGROUND_COLOR, 0],
  [DEFAULT_MONO_COLOR, 100],
];

const DEFAULT_DECAY_GRADIENT_STOPS: InstrumentSnapshotGradientStop[] = [
  [DEFAULT_MONO_COLOR, 0],
  [DEFAULT_BACKGROUND_COLOR, 100],
];

export const DEFAULT_INSTRUMENT_SNAPSHOT: FlatInstrumentSnapshot = {
  version: INSTRUMENT_SNAPSHOT_VERSION,
  type: '2d',
  state: {
    speed: DEFAULT_SPEED_STEPS_PER_SECOND,
    burstSteps: DEFAULT_BURST_STEPS,
    brushEnabled: false,
    previewVisible: true,
    brushApplicationMode: 'stroke',
    brushStampMode: DEFAULT_BRUSH_STAMP_MODE,
    brushAgeStep: DEFAULT_BRUSH_AGE_STEP,
    brushDecayStep: DEFAULT_BRUSH_DECAY_STEP,
    brushRefractoryState: DEFAULT_BRUSH_REFRACTORY_STATE,
    brushShape: 'square',
    brushSize: 3,
    customBrushAvailable: false,
    customBrushPatternId: DEFAULT_CUSTOM_BRUSH_SETTINGS.patternId,
    customBrushParameters: { ...DEFAULT_CUSTOM_BRUSH_SETTINGS.parameters },
    customBrushSeedValue: DEFAULT_CUSTOM_BRUSH_SETTINGS.seedValue,
    fixedBrushPattern: normalizeFixedPatternSelection(
      DEFAULT_FIXED_PATTERN_SELECTION,
    ),
    lineages: DEFAULT_LINEAGES.map((lineage) => ({ ...lineage })),
    selectedLineageId: 0,
    displayMode: DEFAULT_DISPLAY_MODE,
    wrapGrid: DEFAULT_WRAP_GRID,
    viewportZoom: 1,
    planetAtmosphereMode: DEFAULT_PLANET_ATMOSPHERE_MODE,
    planetMapWidth: DEFAULT_PLANET_MAP_WIDTH,
    planetProjection: DEFAULT_PLANET_PROJECTION,
    planetSpinRpm: DEFAULT_PLANET_SPIN_RPM,
    rule: {
      ...DEFAULT_MOORE8_RULE,
      birth: [...DEFAULT_MOORE8_RULE.birth],
      survival: [...DEFAULT_MOORE8_RULE.survival],
    },
    ruleNeighborhood: DEFAULT_RULE_NEIGHBORHOOD,
    ruleNeighborhoodMask: createRuleNeighborhoodPresetMask(
      DEFAULT_RULE_NEIGHBORHOOD,
    ),
    rulePresetSource: createRulePresetSource({
      id: DEFAULT_MOORE8_RULE.id,
      name: DEFAULT_MOORE8_RULE.name,
      neighborhoodId: DEFAULT_RULE_NEIGHBORHOOD,
    }),
    seedPatternId: DEFAULT_SEED_SETTINGS.patternId,
    seedParameters: { ...DEFAULT_SEED_SETTINGS.parameters },
    seedRegion: { ...INITIAL_SEED_REGION },
    seedValue: DEFAULT_SEED_SETTINGS.seedValue,
    seedAgeStampMode: DEFAULT_SEED_SETTINGS.ageStampMode,
    seedLineageStampMode: DEFAULT_SEED_LINEAGE_STAMP_MODE,
    seedInverted: DEFAULT_SEED_SETTINGS.inverted,
    backgroundColor: DEFAULT_BACKGROUND_COLOR,
    monoColor: DEFAULT_MONO_COLOR,
    decayAliveColor: DEFAULT_MONO_COLOR,
    lineageColorEnabled: false,
    deathLineagesEnabled: false,
    lineageMixAmount: 0.7,
    shadingMode: DEFAULT_SHADING_MODE,
    ageGradientStops: DEFAULT_AGE_GRADIENT_STOPS.map(
      ([color, position]): InstrumentSnapshotGradientStop => [color, position],
    ),
    ageLength: 128,
    ageLoop: true,
    decayGradientStops: DEFAULT_DECAY_GRADIENT_STOPS.map(
      ([color, position]): InstrumentSnapshotGradientStop => [color, position],
    ),
    decayLength: 640,
    decayLoop: false,
    refractoryAliveColor: DEFAULT_REFRACTORY_ALIVE_COLOR,
    refractoryGradientStops: DEFAULT_REFRACTORY_GRADIENT_STOPS.map(
      ({ color, position }): InstrumentSnapshotGradientStop => [color, position],
    ),
    experimentalGlowEnabled: false,
    experimentalGlowRadius: DEFAULT_EXPERIMENTAL_GLOW_RADIUS,
    trailAmount: 0,
  },
};

export function createSnapshotFromPartial(
  snapshot: PartialFlatInstrumentSnapshot,
): FlatInstrumentSnapshot {
  const state = mergeSnapshotState(snapshot.state);
  const grid = snapshot.grid ? { ...snapshot.grid } : undefined;

  return {
    version: INSTRUMENT_SNAPSHOT_VERSION,
    type: '2d',
    ...(grid ? { grid } : {}),
    state,
  };
}

function mergeSnapshotState(
  state: PartialFlatInstrumentSnapshotState = {},
): FlatInstrumentSnapshot['state'] {
  const defaultState = DEFAULT_INSTRUMENT_SNAPSHOT.state;
  const requestedRuleNeighborhood = state.ruleNeighborhood
    ?? defaultState.ruleNeighborhood;
  const ruleNeighborhoodMask = state.ruleNeighborhoodMask
    ? createRuleNeighborhoodMask(state.ruleNeighborhoodMask.offsets)
    : requestedRuleNeighborhood === 'custom' && state.customRuleNeighborhood
      ? createRuleNeighborhoodMask(state.customRuleNeighborhood.offsets)
      : isStandardRuleNeighborhoodId(requestedRuleNeighborhood)
        ? createRuleNeighborhoodPresetMask(requestedRuleNeighborhood)
        : createRuleNeighborhoodPresetMask(DEFAULT_RULE_NEIGHBORHOOD);
  const ruleNeighborhood = getRuleNeighborhoodId(ruleNeighborhoodMask);
  const mergedRule = {
    ...defaultState.rule,
    ...state.rule,
    birth: state.rule?.birth
      ? [...state.rule.birth]
      : [...defaultState.rule.birth],
    stateCount: normalizeRuleStateCount(state.rule?.stateCount),
    survival: state.rule?.survival
      ? [...state.rule.survival]
      : [...defaultState.rule.survival],
  };
  const rulePresetSource = state.rulePresetSource === undefined
    ? inferLegacyRulePresetSource(mergedRule, ruleNeighborhood)
    : state.rulePresetSource
      ? { ...state.rulePresetSource }
      : null;
  const ageLength = state.ageLength ?? defaultState.ageLength;
  const decayLength = state.decayLength ?? defaultState.decayLength;
  const refractoryStateCount = getRefractoryStateCount(mergedRule.stateCount);
  const nextState = { ...state };

  delete nextState.customRuleNeighborhood;

  return {
    ...defaultState,
    ...nextState,
    customBrushParameters: mergeParameterValues(
      defaultState.customBrushParameters,
      state.customBrushParameters,
    ),
    fixedBrushPattern: normalizeFixedPatternSelection(
      state.fixedBrushPattern ?? defaultState.fixedBrushPattern,
    ),
    brushAgeStep: clampInteger(
      state.brushAgeStep ?? defaultState.brushAgeStep,
      0,
      Math.max(1, Math.floor(ageLength)),
    ),
    brushDecayStep: clampInteger(
      state.brushDecayStep ?? defaultState.brushDecayStep,
      0,
      Math.max(1, Math.floor(decayLength)),
    ),
    brushRefractoryState: clampInteger(
      state.brushRefractoryState ?? defaultState.brushRefractoryState,
      1,
      Math.max(1, refractoryStateCount),
    ),
    lineages: (state.lineages ?? defaultState.lineages).map((lineage) => ({
      ...lineage,
    })),
    rule: mergedRule,
    ruleNeighborhood,
    ruleNeighborhoodMask,
    rulePresetSource,
    seedParameters: mergeParameterValues(
      defaultState.seedParameters,
      state.seedParameters,
    ),
    seedRegion: {
      ...defaultState.seedRegion,
      ...state.seedRegion,
    },
    ageGradientStops: (state.ageGradientStops ?? defaultState.ageGradientStops).map(
      ([color, position]): InstrumentSnapshotGradientStop => [color, position],
    ),
    decayGradientStops: (state.decayGradientStops ?? defaultState.decayGradientStops).map(
      ([color, position]): InstrumentSnapshotGradientStop => [color, position],
    ),
    refractoryGradientStops: (
      state.refractoryGradientStops ?? defaultState.refractoryGradientStops
    ).map(
      ([color, position]): InstrumentSnapshotGradientStop => [color, position],
    ),
  };
}

function inferLegacyRulePresetSource(
  rule: FlatInstrumentSnapshot['state']['rule'],
  neighborhoodId: FlatInstrumentSnapshot['state']['ruleNeighborhood'],
) {
  if (!isStandardRuleNeighborhoodId(neighborhoodId)) {
    return null;
  }

  const matchingPreset = findMatchingRuleCatalogEntry(
    neighborhoodId,
    rule,
  );

  return matchingPreset ? createRulePresetSource(matchingPreset) : null;
}

function mergeParameterValues(
  defaults: SeedParameterValues,
  overrides: Partial<SeedParameterValues> | undefined,
) {
  const parameters = { ...defaults };

  for (const [key, value] of Object.entries(overrides ?? {})) {
    if (value !== undefined) {
      parameters[key] = value;
    }
  }

  return parameters;
}
