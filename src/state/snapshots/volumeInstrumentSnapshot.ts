import {
  DEFAULT_CAMERA_NAVIGATION,
  MAX_FLY_CAMERA_ACCELERATION,
  MAX_FLY_CAMERA_BRAKING,
  MAX_FLY_CAMERA_SPEED,
  MIN_FLY_CAMERA_ACCELERATION,
  MIN_FLY_CAMERA_BRAKING,
  MIN_FLY_CAMERA_SPEED,
} from '../../constants/camera';
import {
  DEFAULT_BURST_STEPS,
  MAX_BURST_STEPS,
  MIN_BURST_STEPS,
} from '../../constants/defaults';
import {
  DEFAULT_LINEAGES,
  hasMultipleLineages,
} from '../../constants/lineages';
import {
  DEFAULT_SEED_AGE_STAMP_MODE,
  DEFAULT_SEED_AGE_STAMP_RAMP,
  DEFAULT_SEED_LINEAGE_STAMP_MODE,
} from '../../constants/seedOptions';
import {
  clampPosition,
  MAX_PHASE_LENGTH_STEPS,
} from '../../constants/visualPresets';
import { CANONICAL_STARTUP_VISUAL_PRESET } from '../../constants/visualFamilyPresets';
import {
  DEFAULT_TRAIL_ONSET,
  DEFAULT_VISUAL_LAYERS,
} from '../../constants/visualLayers';
import {
  cloneCellSizingSettings,
  DEFAULT_CELL_SIZING,
  DEFAULT_CELL_SIZING_ENABLED,
} from '../../constants/cellSizing';
import {
  DEFAULT_VOLUME_LINEAGE_MIX_AMOUNT,
  DEFAULT_VOLUME_NEIGHBORHOOD,
  DEFAULT_VOLUME_RESOLUTION,
  DEFAULT_VOLUME_RULES,
  DEFAULT_VOLUME_SPEED,
  DEFAULT_VOLUME_WORLD_SHAPE,
  DEFAULT_VOLUME_BOUNDS_VISIBLE,
  DEFAULT_VOLUME_SHADOW_QUALITY,
  DEFAULT_VOLUME_GROUND_ENABLED,
  DEFAULT_VOLUME_GROUND_LIFT,
  DEFAULT_VOLUME_CLAY_ENABLED,
  MAX_VOLUME_GROUND_LIFT,
  MIN_VOLUME_GROUND_LIFT,
  getVolumeMaxNeighborCount,
  MAX_VOLUME_SPEED,
  MIN_VOLUME_SPEED,
} from '../../constants/volumeDefaults';
import {
  clampVolumeSeedRegion,
  createFullVolumeSeedRegion,
  volumeSeedRegionDimensions,
} from '../../simulation/seeding/seedRegion';
import {
  clampVolumeSeedParameters,
  DEFAULT_VOLUME_SEED_PATTERN_ID,
  getDefaultVolumeSeedParameters,
} from '../../simulation/volume/seeding/volumeSeedPatterns';
import {
  normalizeVolumeStateCount,
} from '../../simulation/volume/rules/volumeRule';
import { clamp, clampInteger } from '../../utilities/numberUtils';
import type {
  VolumeInstrumentState,
  VolumeNeighborhoodId,
} from '../volume/volumeTypes';
import {
  INSTRUMENT_SNAPSHOT_VERSION,
  type InstrumentSnapshotGradientStop,
  type PartialVolumeInstrumentSnapshot,
  type VolumeInstrumentSnapshot,
} from './snapshotTypes';

const DEFAULT_VOLUME_GRID = {
  width: DEFAULT_VOLUME_RESOLUTION,
  height: DEFAULT_VOLUME_RESOLUTION,
  depth: DEFAULT_VOLUME_RESOLUTION,
};

export const DEFAULT_VOLUME_INSTRUMENT_SNAPSHOT:
VolumeInstrumentSnapshot = {
  version: INSTRUMENT_SNAPSHOT_VERSION,
  type: '3d',
  state: {
    speed: DEFAULT_VOLUME_SPEED,
    burstSteps: DEFAULT_BURST_STEPS,
    autoRotate: false,
    cellSizing: cloneCellSizingSettings(DEFAULT_CELL_SIZING),
    cellSizingEnabled: DEFAULT_CELL_SIZING_ENABLED,
    flyCameraAcceleration: DEFAULT_CAMERA_NAVIGATION.acceleration,
    flyCameraBraking: DEFAULT_CAMERA_NAVIGATION.braking,
    flyCameraSpeed: DEFAULT_CAMERA_NAVIGATION.speed,
    boundsVisible: DEFAULT_VOLUME_BOUNDS_VISIBLE,
    shadowQuality: DEFAULT_VOLUME_SHADOW_QUALITY,
    groundEnabled: DEFAULT_VOLUME_GROUND_ENABLED,
    groundLift: DEFAULT_VOLUME_GROUND_LIFT,
    clayEnabled: DEFAULT_VOLUME_CLAY_ENABLED,
    worldShape: DEFAULT_VOLUME_WORLD_SHAPE,
    wrapVolume: false,
    rule: {
      ...DEFAULT_VOLUME_RULES[DEFAULT_VOLUME_NEIGHBORHOOD],
      birth: [...DEFAULT_VOLUME_RULES[DEFAULT_VOLUME_NEIGHBORHOOD].birth],
      survival: [
        ...DEFAULT_VOLUME_RULES[DEFAULT_VOLUME_NEIGHBORHOOD].survival,
      ],
    },
    ruleNeighborhood: DEFAULT_VOLUME_NEIGHBORHOOD,
    seedPatternId: DEFAULT_VOLUME_SEED_PATTERN_ID,
    seedParameters: getDefaultVolumeSeedParameters(
      DEFAULT_VOLUME_SEED_PATTERN_ID,
      DEFAULT_VOLUME_GRID,
    ),
    seedRegion: createFullVolumeSeedRegion(DEFAULT_VOLUME_GRID),
    seedValue: 'origin',
    seedAgeStampMode: DEFAULT_SEED_AGE_STAMP_MODE,
    seedAgeStampRamp: { ...DEFAULT_SEED_AGE_STAMP_RAMP },
    seedLineageStampMode: DEFAULT_SEED_LINEAGE_STAMP_MODE,
    seedInverted: false,
    lineages: DEFAULT_LINEAGES.map((lineage) => ({ ...lineage })),
    selectedLineageId: 0,
    backgroundColor: CANONICAL_STARTUP_VISUAL_PRESET.backgroundColor,
    monoColor: CANONICAL_STARTUP_VISUAL_PRESET.monoColor,
    monoColorEnabled: true,
    lineageColorEnabled: false,
    lineageMixAmount: DEFAULT_VOLUME_LINEAGE_MIX_AMOUNT,
    visualLayers: { ...DEFAULT_VISUAL_LAYERS },
    trailOnset: DEFAULT_TRAIL_ONSET,
    ageGradientStops: encodeGradientStops(
      CANONICAL_STARTUP_VISUAL_PRESET.ageGradientStops,
    ),
    ageLength: CANONICAL_STARTUP_VISUAL_PRESET.ageLength,
    ageLoop: CANONICAL_STARTUP_VISUAL_PRESET.ageLoop,
    refractoryGradientStops: encodeGradientStops(
      CANONICAL_STARTUP_VISUAL_PRESET.refractoryGradientStops,
    ),
    trailGradientStops: encodeGradientStops(
      CANONICAL_STARTUP_VISUAL_PRESET.trailGradientStops,
    ),
    trailLength: CANONICAL_STARTUP_VISUAL_PRESET.trailLength,
    trailLoop: CANONICAL_STARTUP_VISUAL_PRESET.trailLoop,
  },
};

export function createVolumeSnapshotFromPartial(
  snapshot: PartialVolumeInstrumentSnapshot,
): VolumeInstrumentSnapshot {
  const state = {
    ...DEFAULT_VOLUME_INSTRUMENT_SNAPSHOT.state,
    ...snapshot.state,
  };

  return {
    version: INSTRUMENT_SNAPSHOT_VERSION,
    type: '3d',
    ...(snapshot.grid ? { grid: { ...snapshot.grid } } : {}),
    state: {
      ...state,
      rule: {
        ...state.rule,
        birth: [...state.rule.birth],
        survival: [...state.rule.survival],
      },
      seedParameters: { ...state.seedParameters },
      seedRegion: { ...state.seedRegion },
      lineages: state.lineages.map((lineage) => ({ ...lineage })),
      cellSizing: cloneCellSizingSettings(state.cellSizing),
      visualLayers: { ...state.visualLayers },
      ageGradientStops: cloneGradientStops(state.ageGradientStops),
      refractoryGradientStops: cloneGradientStops(
        state.refractoryGradientStops,
      ),
      trailGradientStops: cloneGradientStops(state.trailGradientStops),
    },
  };
}

export function createVolumeInstrumentSnapshot(
  state: VolumeInstrumentState,
): VolumeInstrumentSnapshot {
  return {
    version: INSTRUMENT_SNAPSHOT_VERSION,
    type: '3d',
    grid: { ...state.gridDimensions },
    state: {
      speed: state.speed,
      burstSteps: state.burstSteps,
      autoRotate: state.autoRotate,
      cellSizing: cloneCellSizingSettings(state.cellSizing),
      cellSizingEnabled: state.cellSizingEnabled,
      flyCameraAcceleration: state.flyCameraAcceleration,
      flyCameraBraking: state.flyCameraBraking,
      flyCameraSpeed: state.flyCameraSpeed,
      boundsVisible: state.boundsVisible,
      shadowQuality: state.shadowQuality,
      groundEnabled: state.groundEnabled,
      groundLift: state.groundLift,
      clayEnabled: state.clayEnabled,
      worldShape: state.worldShape,
      wrapVolume: state.wrapVolume,
      rule: {
        birth: [...state.birth],
        stateCount: state.stateCount,
        survival: [...state.survival],
      },
      ruleNeighborhood: state.neighborhoodId,
      seedPatternId: state.seedPatternId,
      seedParameters: { ...state.seedParameters },
      seedRegion: { ...state.seedRegion },
      seedValue: state.seedValue,
      seedAgeStampMode: state.seedAgeStampMode,
      seedAgeStampRamp: { ...state.seedAgeStampRamp },
      seedLineageStampMode: state.seedLineageStampMode,
      seedInverted: state.seedInverted,
      lineages: state.lineages.map((lineage) => ({ ...lineage })),
      selectedLineageId: state.selectedLineageId,
      backgroundColor: state.backgroundColor,
      monoColor: state.monoColor,
      monoColorEnabled: state.monoColorEnabled,
      lineageColorEnabled: state.lineageColorEnabled,
      lineageMixAmount: state.lineageMixAmount,
      visualLayers: { ...state.visualLayers },
      trailOnset: state.trailOnset,
      ageGradientStops: state.ageGradientStops.map(
        ({ color, position }) => [color, position],
      ),
      ageLength: state.ageLength,
      ageLoop: state.ageLoop,
      refractoryGradientStops: state.refractoryGradientStops.map(
        ({ color, position }) => [color, position],
      ),
      trailGradientStops: state.trailGradientStops.map(
        ({ color, position }) => [color, position],
      ),
      trailLength: state.trailLength,
      trailLoop: state.trailLoop,
    },
  };
}

export function createVolumeInstrumentSnapshotPatch(
  snapshot: VolumeInstrumentSnapshot,
  state: VolumeInstrumentState,
  options: { applyGrid?: boolean } = {},
): Partial<VolumeInstrumentState> {
  const gridDimensions = options.applyGrid && snapshot.grid
    ? { ...snapshot.grid }
    : state.gridDimensions;
  const dimensionsChanged = !volumeDimensionsMatch(
    state.gridDimensions,
    gridDimensions,
  );
  const seedRegion = clampVolumeSeedRegion(
    snapshot.state.seedRegion,
    gridDimensions,
  );
  const seedDimensions = volumeSeedRegionDimensions(
    seedRegion,
    gridDimensions,
  );
  const neighborhoodId = normalizeVolumeNeighborhood(
    snapshot.state.ruleNeighborhood,
  );
  const lineages = snapshot.state.lineages.map((lineage) => ({ ...lineage }));
  const selectedLineageId = lineages.some(
    (lineage) => lineage.id === snapshot.state.selectedLineageId,
  )
    ? snapshot.state.selectedLineageId
    : (lineages[0]?.id ?? 0);
  return {
    speed: clampInteger(
      snapshot.state.speed,
      MIN_VOLUME_SPEED,
      MAX_VOLUME_SPEED,
    ),
    burstSteps: clampInteger(
      snapshot.state.burstSteps,
      MIN_BURST_STEPS,
      MAX_BURST_STEPS,
    ),
    autoRotate: snapshot.state.autoRotate,
    cellSizing: cloneCellSizingSettings(snapshot.state.cellSizing),
    cellSizingEnabled: snapshot.state.cellSizingEnabled,
    flyCameraAcceleration: clamp(
      snapshot.state.flyCameraAcceleration,
      MIN_FLY_CAMERA_ACCELERATION,
      MAX_FLY_CAMERA_ACCELERATION,
    ),
    flyCameraBraking: clamp(
      snapshot.state.flyCameraBraking,
      MIN_FLY_CAMERA_BRAKING,
      MAX_FLY_CAMERA_BRAKING,
    ),
    flyCameraSpeed: clamp(
      snapshot.state.flyCameraSpeed,
      MIN_FLY_CAMERA_SPEED,
      MAX_FLY_CAMERA_SPEED,
    ),
    boundsVisible: snapshot.state.boundsVisible,
    shadowQuality: snapshot.state.shadowQuality,
    groundEnabled: snapshot.state.groundEnabled,
    groundLift: clamp(
      snapshot.state.groundLift,
      MIN_VOLUME_GROUND_LIFT,
      MAX_VOLUME_GROUND_LIFT,
    ),
    clayEnabled: snapshot.state.clayEnabled,
    worldShape: snapshot.state.worldShape,
    wrapVolume:
      snapshot.state.worldShape === 'cube' && snapshot.state.wrapVolume,
    birth: normalizeVolumeRuleCounts(
      snapshot.state.rule.birth,
      neighborhoodId,
    ),
    survival: normalizeVolumeRuleCounts(
      snapshot.state.rule.survival,
      neighborhoodId,
    ),
    stateCount: normalizeVolumeStateCount(snapshot.state.rule.stateCount),
    neighborhoodId,
    seedPatternId: snapshot.state.seedPatternId,
    seedParameters: clampVolumeSeedParameters(
      snapshot.state.seedPatternId,
      snapshot.state.seedParameters,
      seedDimensions,
    ),
    seedRegion,
    seedValue: snapshot.state.seedValue,
    seedAgeStampMode: snapshot.state.seedAgeStampMode,
    seedAgeStampRamp: { ...snapshot.state.seedAgeStampRamp },
    seedLineageStampMode: snapshot.state.seedLineageStampMode,
    seedInverted: snapshot.state.seedInverted,
    lineages,
    selectedLineageId,
    lineageColorEnabled:
      hasMultipleLineages(lineages) && snapshot.state.lineageColorEnabled,
    lineageMixAmount: clamp(snapshot.state.lineageMixAmount, 0, 1),
    backgroundColor: snapshot.state.backgroundColor,
    monoColor: snapshot.state.monoColor,
    monoColorEnabled: snapshot.state.monoColorEnabled,
    visualLayers: { ...snapshot.state.visualLayers },
    trailOnset: snapshot.state.trailOnset,
    ageGradientStops: decodeGradientStops(
      snapshot.state.ageGradientStops,
    ),
    ageLength: clampInteger(
      snapshot.state.ageLength,
      1,
      MAX_PHASE_LENGTH_STEPS,
    ),
    ageLoop: snapshot.state.ageLoop,
    refractoryGradientStops: decodeGradientStops(
      snapshot.state.refractoryGradientStops,
    ),
    trailGradientStops: decodeGradientStops(
      snapshot.state.trailGradientStops,
    ),
    trailLength: clampInteger(
      snapshot.state.trailLength,
      1,
      MAX_PHASE_LENGTH_STEPS,
    ),
    trailLoop: snapshot.state.trailLoop,
    ...(dimensionsChanged ? { gridDimensions } : {}),
    seedApplyToken: dimensionsChanged
      ? state.seedApplyToken
      : state.seedApplyToken + 1,
    isPlaying:
      state.seedDesignerPreviewWasPlaying
      ?? state.seedPreviewWasPlaying
      ?? state.isPlaying,
    lineageMutation: null,
    seedDesignerPreviewActive: false,
    seedDesignerPreviewWasPlaying: null,
    seedPreviewWasPlaying: null,
  };
}

function cloneGradientStops(stops: InstrumentSnapshotGradientStop[]) {
  return stops.map(
    ([color, position]): InstrumentSnapshotGradientStop => [color, position],
  );
}

function encodeGradientStops(
  stops: readonly { color: string; position: number }[],
) {
  return stops.map(
    ({ color, position }): InstrumentSnapshotGradientStop => [color, position],
  );
}

function decodeGradientStops(stops: InstrumentSnapshotGradientStop[]) {
  return stops.map(([color, position]) => ({
    color,
    position: clampPosition(position),
  }));
}

function normalizeVolumeNeighborhood(
  neighborhoodId: VolumeNeighborhoodId,
) {
  return neighborhoodId === 'von-neumann-6'
    ? neighborhoodId
    : DEFAULT_VOLUME_NEIGHBORHOOD;
}

function normalizeVolumeRuleCounts(
  counts: readonly number[],
  neighborhoodId: VolumeNeighborhoodId,
) {
  const maxNeighborCount = getVolumeMaxNeighborCount(neighborhoodId);

  return Array.from(new Set(
    counts
      .filter(Number.isFinite)
      .map((count) => clampInteger(count, 0, maxNeighborCount)),
  )).sort((left, right) => left - right);
}

function volumeDimensionsMatch(
  left: VolumeInstrumentState['gridDimensions'],
  right: VolumeInstrumentState['gridDimensions'],
) {
  return left.width === right.width
    && left.height === right.height
    && left.depth === right.depth;
}
