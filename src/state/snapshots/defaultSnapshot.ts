import {
  DEFAULT_BACKGROUND_COLOR,
  DEFAULT_EXPERIMENTAL_GLOW_RADIUS,
  DEFAULT_MONO_COLOR,
  DEFAULT_REFRACTORY_GRADIENT_STOPS,
} from '../../constants/visualPresets';
import {
  DEFAULT_TRAIL_ONSET,
  DEFAULT_VISUAL_LAYERS,
} from '../../constants/visualLayers';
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
  DEFAULT_BRUSH_REFRACTORY_STATE,
  DEFAULT_BRUSH_STAMP_MODE,
  DEFAULT_BRUSH_TRAIL_STEP,
} from '../../constants/brushOptions';
import { DEFAULT_LINEAGES } from '../../constants/lineages';
import { DEFAULT_MOORE8_RULE } from '../../constants/rulePresets';
import { DEFAULT_SEED_LINEAGE_STAMP_MODE } from '../../constants/seedOptions';
import { DEFAULT_CUSTOM_BRUSH_SETTINGS } from '../../simulation/brush/brushMasks';
import {
  DEFAULT_FIXED_PATTERN_SELECTION,
  normalizeFixedPatternSelection,
} from '../../simulation/patterns/fixedPattern';
import { DEFAULT_SEED_SETTINGS } from '../../simulation/seeding/seedPatterns';
import { INITIAL_SEED_REGION } from '../../simulation/seeding/seedRegion';
import { createRulePresetSource } from '../../simulation/rules/ruleCatalog';
import {
  createRuleNeighborhoodPresetMask,
  DEFAULT_RULE_NEIGHBORHOOD,
} from '../../simulation/rules/ruleNeighborhood';
import {
  INSTRUMENT_SNAPSHOT_VERSION,
  type FlatInstrumentSnapshot,
  type InstrumentSnapshotGradientStop,
  type PartialFlatInstrumentSnapshot,
} from './snapshotTypes';

const DEFAULT_AGE_GRADIENT_STOPS: InstrumentSnapshotGradientStop[] = [
  [DEFAULT_BACKGROUND_COLOR, 0],
  [DEFAULT_MONO_COLOR, 100],
];

const DEFAULT_TRAIL_GRADIENT_STOPS: InstrumentSnapshotGradientStop[] = [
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
    brushTrailStep: DEFAULT_BRUSH_TRAIL_STEP,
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
    lineageColorEnabled: false,
    deathLineagesEnabled: false,
    lineageMixAmount: 0.7,
    visualLayers: { ...DEFAULT_VISUAL_LAYERS },
    trailOnset: DEFAULT_TRAIL_ONSET,
    ageGradientStops: DEFAULT_AGE_GRADIENT_STOPS.map(
      ([color, position]): InstrumentSnapshotGradientStop => [color, position],
    ),
    ageLength: 128,
    ageLoop: true,
    trailGradientStops: DEFAULT_TRAIL_GRADIENT_STOPS.map(
      ([color, position]): InstrumentSnapshotGradientStop => [color, position],
    ),
    trailLength: 640,
    trailLoop: false,
    refractoryGradientStops: DEFAULT_REFRACTORY_GRADIENT_STOPS.map(
      ({ color, position }): InstrumentSnapshotGradientStop => [color, position],
    ),
    experimentalGlowEnabled: false,
    experimentalGlowRadius: DEFAULT_EXPERIMENTAL_GLOW_RADIUS,
    persistenceAmount: 0,
  },
};

export function createSnapshotFromPartial(
  snapshot: PartialFlatInstrumentSnapshot,
): FlatInstrumentSnapshot {
  const state = {
    ...DEFAULT_INSTRUMENT_SNAPSHOT.state,
    ...snapshot.state,
  };

  return {
    version: INSTRUMENT_SNAPSHOT_VERSION,
    type: '2d',
    ...(snapshot.grid ? { grid: { ...snapshot.grid } } : {}),
    state: {
      ...state,
      customBrushParameters: { ...state.customBrushParameters },
      fixedBrushPattern: {
        patternId: state.fixedBrushPattern.patternId,
        transform: { ...state.fixedBrushPattern.transform },
      },
      lineages: state.lineages.map((lineage) => ({ ...lineage })),
      rule: {
        ...state.rule,
        birth: [...state.rule.birth],
        survival: [...state.rule.survival],
      },
      ruleNeighborhoodMask: {
        offsets: state.ruleNeighborhoodMask.offsets.map(
          ([x, y]) => [x, y] as const,
        ),
      },
      rulePresetSource: state.rulePresetSource
        ? { ...state.rulePresetSource }
        : null,
      seedParameters: { ...state.seedParameters },
      seedRegion: { ...state.seedRegion },
      visualLayers: { ...state.visualLayers },
      ageGradientStops: cloneGradientStops(state.ageGradientStops),
      trailGradientStops: cloneGradientStops(state.trailGradientStops),
      refractoryGradientStops: cloneGradientStops(
        state.refractoryGradientStops,
      ),
    },
  };
}

function cloneGradientStops(stops: InstrumentSnapshotGradientStop[]) {
  return stops.map(
    ([color, position]): InstrumentSnapshotGradientStop => [color, position],
  );
}
