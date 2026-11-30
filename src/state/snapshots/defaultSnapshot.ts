import { CANONICAL_STARTUP_VISUAL_PRESET } from '../../constants/visualFamilyPresets';
import {
  cloneCellSizingSettings,
  DEFAULT_CELL_SIZING,
  DEFAULT_CELL_SIZING_ENABLED,
} from '../../constants/cellSizing';
import { DEFAULT_CELL_SHAPE } from '../../constants/cellShapes';
import { DEFAULT_GLOW_RADIUS } from '../../constants/visualEffects';
import {
  cloneRegionBComposition,
  DEFAULT_REGION_B_COMPOSITION,
  DEFAULT_TRAIL_ONSET,
  DEFAULT_VISUAL_LAYERS,
} from '../../constants/visualLayers';
import {
  DEFAULT_BURST_STEPS,
  DEFAULT_PLANET_ATMOSPHERE_MODE,
  DEFAULT_PLANET_PLAIN,
  DEFAULT_PLANET_SPIN_RPM,
  DEFAULT_SPEED_STEPS_PER_SECOND,
  DEFAULT_WRAP_GRID,
} from '../../constants/defaults';
import { DEFAULT_DISPLAY_MODE } from '../../constants/displayModes';
import { DEFAULT_CAMERA_PROJECTION, DEFAULT_CAMERA_NAVIGATION } from '../../constants/camera';
import {
  cloneSurfaceHeights,
  DEFAULT_SURFACE_HEIGHTS,
  DEFAULT_SURFACE_TYPE,
  DEFAULT_SURFACE_COLOR_MODE,
  DEFAULT_SURFACE_SMOOTHNESS,
  DEFAULT_SURFACE_COLOR_SMOOTHNESS,
} from '../../constants/surface';
import {
  DEFAULT_SCENE_FORM,
  DEFAULT_SCENE_GROUND_MODE,
  DEFAULT_SCENE_PLATFORM_THICKNESS,
  DEFAULT_SCENE_PLATFORM_PADDING,
  DEFAULT_SCENE_SHADOW_QUALITY,
  DEFAULT_SCENE_NIGHT_AMOUNT,
  DEFAULT_SCENE_CLAY_ENABLED,
  DEFAULT_SCENE_BLACK_BACKGROUND,
} from '../../constants/scene';
import {
  DEFAULT_BRUSH_AGE_STEP,
  DEFAULT_BRUSH_REFRACTORY_STATE,
  DEFAULT_BRUSH_STAMP_MODE,
  DEFAULT_BRUSH_TRAIL_STEP,
} from '../../constants/brushOptions';
import { DEFAULT_LINEAGES } from '../../constants/lineages';
import { DEFAULT_MOORE8_RULE } from '../../constants/rulePresets';
import { DEFAULT_RULE_SPLIT_SETTINGS } from '../../constants/ruleSplit';
import { DEFAULT_SEED_LINEAGE_STAMP_MODE } from '../../constants/seedOptions';
import { DEFAULT_CUSTOM_BRUSH_SETTINGS } from '../../simulation/brush/brushMasks';
import {
  DEFAULT_FIXED_PATTERN_SELECTION,
  normalizeFixedPatternSelection,
} from '../../simulation/patterns/fixedPattern';
import { DEFAULT_SEED_SETTINGS } from '../../simulation/seeding/seedPatterns';
import { INITIAL_SEED_REGION } from '../../simulation/seeding/seedRegion';
import { createRulePresetSource } from '../../simulation/rules/ruleCatalog';
import { cloneRuleSplitSettings } from '../../simulation/rules/ruleSplit';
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

export const DEFAULT_INSTRUMENT_SNAPSHOT: FlatInstrumentSnapshot = {
  version: INSTRUMENT_SNAPSHOT_VERSION,
  type: '2d',
  userPatterns: [],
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
    sceneForm: DEFAULT_SCENE_FORM,
    cameraNavigation: { ...DEFAULT_CAMERA_NAVIGATION },
    surfaceHeights: cloneSurfaceHeights(DEFAULT_SURFACE_HEIGHTS),
    surfaceType: DEFAULT_SURFACE_TYPE,
    planetPlain: DEFAULT_PLANET_PLAIN,
    surfaceColorMode: DEFAULT_SURFACE_COLOR_MODE,
    surfaceSmoothness: DEFAULT_SURFACE_SMOOTHNESS,
    surfaceColorSmoothness: DEFAULT_SURFACE_COLOR_SMOOTHNESS,
    sceneGroundMode: DEFAULT_SCENE_GROUND_MODE,
    scenePlatformThickness: DEFAULT_SCENE_PLATFORM_THICKNESS,
    scenePlatformPadding: DEFAULT_SCENE_PLATFORM_PADDING,
    sceneShadowQuality: DEFAULT_SCENE_SHADOW_QUALITY,
    sceneNightAmount: DEFAULT_SCENE_NIGHT_AMOUNT,
    sceneClayEnabled: DEFAULT_SCENE_CLAY_ENABLED,
    sceneBlackBackground: DEFAULT_SCENE_BLACK_BACKGROUND,
    sceneCameraProjection: DEFAULT_CAMERA_PROJECTION,
    wrapGrid: DEFAULT_WRAP_GRID,
    viewportZoom: 1,
    planetAtmosphereMode: DEFAULT_PLANET_ATMOSPHERE_MODE,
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
    ruleSplit: cloneRuleSplitSettings(DEFAULT_RULE_SPLIT_SETTINGS),
    ruleSplitTemporarilyEnabled: false,
    seedPatternId: DEFAULT_SEED_SETTINGS.patternId,
    seedParameters: { ...DEFAULT_SEED_SETTINGS.parameters },
    seedRegion: { ...INITIAL_SEED_REGION },
    seedValue: DEFAULT_SEED_SETTINGS.seedValue,
    seedAgeStampMode: DEFAULT_SEED_SETTINGS.ageStampMode,
    seedAgeStampRamp: { ...DEFAULT_SEED_SETTINGS.ageStampRamp },
    seedLineageStampMode: DEFAULT_SEED_LINEAGE_STAMP_MODE,
    seedInverted: DEFAULT_SEED_SETTINGS.inverted,
    backgroundColor: CANONICAL_STARTUP_VISUAL_PRESET.backgroundColor,
    cellShape: DEFAULT_CELL_SHAPE,
    cellSizing: cloneCellSizingSettings(DEFAULT_CELL_SIZING),
    cellSizingEnabled: DEFAULT_CELL_SIZING_ENABLED,
    monoColor: CANONICAL_STARTUP_VISUAL_PRESET.monoColor,
    monoColorEnabled: true,
    lineageColorEnabled: false,
    deathLineagesEnabled: false,
    lineageMixAmount: 0.7,
    visualLayers: { ...DEFAULT_VISUAL_LAYERS },
    regionBComposition: cloneRegionBComposition(DEFAULT_REGION_B_COMPOSITION),
    trailOnset: DEFAULT_TRAIL_ONSET,
    ageGradientStops: CANONICAL_STARTUP_VISUAL_PRESET.ageGradientStops.map(
      ({ color, position }): InstrumentSnapshotGradientStop => [color, position],
    ),
    ageLength: CANONICAL_STARTUP_VISUAL_PRESET.ageLength,
    ageLoop: CANONICAL_STARTUP_VISUAL_PRESET.ageLoop,
    trailGradientStops: CANONICAL_STARTUP_VISUAL_PRESET.trailGradientStops.map(
      ({ color, position }): InstrumentSnapshotGradientStop => [color, position],
    ),
    trailLength: CANONICAL_STARTUP_VISUAL_PRESET.trailLength,
    trailLoop: CANONICAL_STARTUP_VISUAL_PRESET.trailLoop,
    refractoryGradientStops:
      CANONICAL_STARTUP_VISUAL_PRESET.refractoryGradientStops.map(
        ({ color, position }): InstrumentSnapshotGradientStop => [
          color,
          position,
        ],
      ),
    glowEnabled: false,
    glowRadius: DEFAULT_GLOW_RADIUS,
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
    userPatterns: structuredClone(snapshot.userPatterns ?? []),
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
      ruleSplit: cloneRuleSplitSettings(state.ruleSplit),
      seedParameters: { ...state.seedParameters },
      seedRegion: { ...state.seedRegion },
      cellSizing: cloneCellSizingSettings(state.cellSizing),
      surfaceHeights: cloneSurfaceHeights(state.surfaceHeights),
      cameraNavigation: { ...state.cameraNavigation },
      visualLayers: { ...state.visualLayers },
      regionBComposition: cloneRegionBComposition(state.regionBComposition),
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
