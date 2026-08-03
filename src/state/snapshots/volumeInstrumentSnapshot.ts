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
  DEFAULT_SEED_LINEAGE_STAMP_MODE,
} from '../../constants/seedOptions';
import {
  clampPosition,
  MAX_PHASE_LENGTH_STEPS,
} from '../../constants/visualPresets';
import {
  DEFAULT_VOLUME_BACKGROUND_COLOR,
  DEFAULT_VOLUME_CAMERA_MODE,
  DEFAULT_VOLUME_COLOR_MODE,
  DEFAULT_VOLUME_LINEAGE_MIX_AMOUNT,
  DEFAULT_VOLUME_FLY_CAMERA_ACCELERATION,
  DEFAULT_VOLUME_FLY_CAMERA_BRAKING,
  DEFAULT_VOLUME_FLY_CAMERA_SPEED,
  DEFAULT_VOLUME_LIVE_COLOR,
  DEFAULT_VOLUME_NEIGHBORHOOD,
  DEFAULT_VOLUME_RESOLUTION,
  DEFAULT_VOLUME_RULES,
  DEFAULT_VOLUME_SPEED,
  DEFAULT_VOLUME_VOXEL_AGE_SIZING_MODE,
  DEFAULT_VOLUME_VOXEL_FILL,
  DEFAULT_VOLUME_VOXEL_MIN_FILL,
  DEFAULT_VOLUME_WORLD_SHAPE,
  getVolumeMaxNeighborCount,
  MAX_VOLUME_SPEED,
  MAX_VOLUME_FLY_CAMERA_ACCELERATION,
  MAX_VOLUME_FLY_CAMERA_BRAKING,
  MAX_VOLUME_FLY_CAMERA_SPEED,
  MAX_VOLUME_VOXEL_FILL,
  MIN_VOLUME_SPEED,
  MIN_VOLUME_FLY_CAMERA_ACCELERATION,
  MIN_VOLUME_FLY_CAMERA_BRAKING,
  MIN_VOLUME_FLY_CAMERA_SPEED,
  MIN_VOLUME_VOXEL_FILL,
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
  type PartialVolumeInstrumentSnapshotState,
  type VolumeInstrumentSnapshot,
  type VolumeInstrumentSnapshotState,
} from './snapshotTypes';

const DEFAULT_VOLUME_GRID = {
  width: DEFAULT_VOLUME_RESOLUTION,
  height: DEFAULT_VOLUME_RESOLUTION,
  depth: DEFAULT_VOLUME_RESOLUTION,
};

const DEFAULT_VOLUME_AGE_GRADIENT_STOPS:
InstrumentSnapshotGradientStop[] = [
  [DEFAULT_VOLUME_BACKGROUND_COLOR, 0],
  [DEFAULT_VOLUME_LIVE_COLOR, 100],
];

const DEFAULT_VOLUME_REFRACTORY_GRADIENT_STOPS:
InstrumentSnapshotGradientStop[] = [
  [DEFAULT_VOLUME_LIVE_COLOR, 0],
  [DEFAULT_VOLUME_BACKGROUND_COLOR, 100],
];

export const DEFAULT_VOLUME_INSTRUMENT_SNAPSHOT:
VolumeInstrumentSnapshot = {
  version: INSTRUMENT_SNAPSHOT_VERSION,
  type: '3d',
  state: {
    speed: DEFAULT_VOLUME_SPEED,
    burstSteps: DEFAULT_BURST_STEPS,
    autoRotate: false,
    cameraMode: DEFAULT_VOLUME_CAMERA_MODE,
    flyCameraAcceleration: DEFAULT_VOLUME_FLY_CAMERA_ACCELERATION,
    flyCameraBraking: DEFAULT_VOLUME_FLY_CAMERA_BRAKING,
    flyCameraSpeed: DEFAULT_VOLUME_FLY_CAMERA_SPEED,
    boundsVisible: true,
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
    seedLineageStampMode: DEFAULT_SEED_LINEAGE_STAMP_MODE,
    seedInverted: false,
    lineages: DEFAULT_LINEAGES.map((lineage) => ({ ...lineage })),
    selectedLineageId: 0,
    backgroundColor: DEFAULT_VOLUME_BACKGROUND_COLOR,
    liveColor: DEFAULT_VOLUME_LIVE_COLOR,
    refractoryAliveColor: DEFAULT_VOLUME_LIVE_COLOR,
    lineageColorEnabled: false,
    lineageMixAmount: DEFAULT_VOLUME_LINEAGE_MIX_AMOUNT,
    colorMode: DEFAULT_VOLUME_COLOR_MODE,
    ageGradientStops: cloneGradientStops(
      DEFAULT_VOLUME_AGE_GRADIENT_STOPS,
    ),
    ageLength: 128,
    ageLoop: true,
    refractoryGradientStops: cloneGradientStops(
      DEFAULT_VOLUME_REFRACTORY_GRADIENT_STOPS,
    ),
    voxelAgeSizingMode: DEFAULT_VOLUME_VOXEL_AGE_SIZING_MODE,
    voxelFill: DEFAULT_VOLUME_VOXEL_FILL,
    voxelMinFill: DEFAULT_VOLUME_VOXEL_MIN_FILL,
  },
};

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
      cameraMode: state.cameraMode,
      flyCameraAcceleration: state.flyCameraAcceleration,
      flyCameraBraking: state.flyCameraBraking,
      flyCameraSpeed: state.flyCameraSpeed,
      boundsVisible: state.boundsVisible,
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
      seedLineageStampMode: state.seedLineageStampMode,
      seedInverted: state.seedInverted,
      lineages: state.lineages.map((lineage) => ({ ...lineage })),
      selectedLineageId: state.selectedLineageId,
      backgroundColor: state.backgroundColor,
      liveColor: state.liveColor,
      refractoryAliveColor: state.refractoryAliveColor,
      lineageColorEnabled: state.lineageColorEnabled,
      lineageMixAmount: state.lineageMixAmount,
      colorMode: state.colorMode,
      ageGradientStops: state.ageGradientStops.map(
        ({ color, position }) => [color, position],
      ),
      ageLength: state.ageLength,
      ageLoop: state.ageLoop,
      refractoryGradientStops: state.refractoryGradientStops.map(
        ({ color, position }) => [color, position],
      ),
      voxelAgeSizingMode: state.voxelAgeSizingMode,
      voxelFill: state.voxelFill,
      voxelMinFill: state.voxelMinFill,
    },
  };
}

export function createVolumeSnapshotFromPartial(
  snapshot: PartialVolumeInstrumentSnapshot,
): VolumeInstrumentSnapshot {
  const grid = snapshot.grid ? { ...snapshot.grid } : undefined;

  return {
    version: INSTRUMENT_SNAPSHOT_VERSION,
    type: '3d',
    ...(grid ? { grid } : {}),
    state: mergeVolumeSnapshotState(
      snapshot.state,
      grid ?? DEFAULT_VOLUME_GRID,
    ),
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
  const voxelFill = clamp(
    snapshot.state.voxelFill,
    MIN_VOLUME_VOXEL_FILL,
    MAX_VOLUME_VOXEL_FILL,
  );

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
    cameraMode: snapshot.state.cameraMode,
    flyCameraAcceleration: clamp(
      snapshot.state.flyCameraAcceleration,
      MIN_VOLUME_FLY_CAMERA_ACCELERATION,
      MAX_VOLUME_FLY_CAMERA_ACCELERATION,
    ),
    flyCameraBraking: clamp(
      snapshot.state.flyCameraBraking,
      MIN_VOLUME_FLY_CAMERA_BRAKING,
      MAX_VOLUME_FLY_CAMERA_BRAKING,
    ),
    flyCameraSpeed: clamp(
      snapshot.state.flyCameraSpeed,
      MIN_VOLUME_FLY_CAMERA_SPEED,
      MAX_VOLUME_FLY_CAMERA_SPEED,
    ),
    boundsVisible: snapshot.state.boundsVisible,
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
    seedLineageStampMode: snapshot.state.seedLineageStampMode,
    seedInverted: snapshot.state.seedInverted,
    lineages,
    selectedLineageId,
    lineageColorEnabled:
      hasMultipleLineages(lineages) && snapshot.state.lineageColorEnabled,
    lineageMixAmount: clamp(snapshot.state.lineageMixAmount, 0, 1),
    backgroundColor: snapshot.state.backgroundColor,
    liveColor: snapshot.state.liveColor,
    refractoryAliveColor: snapshot.state.refractoryAliveColor,
    colorMode: snapshot.state.colorMode,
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
    voxelAgeSizingMode: snapshot.state.voxelAgeSizingMode,
    voxelFill,
    voxelMinFill: clamp(
      snapshot.state.voxelMinFill,
      MIN_VOLUME_VOXEL_FILL,
      voxelFill,
    ),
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

function mergeVolumeSnapshotState(
  state: PartialVolumeInstrumentSnapshotState = {},
  gridDimensions = DEFAULT_VOLUME_GRID,
): VolumeInstrumentSnapshotState {
  const defaults = DEFAULT_VOLUME_INSTRUMENT_SNAPSHOT.state;
  const ruleNeighborhood = state.ruleNeighborhood ?? defaults.ruleNeighborhood;
  const defaultRule = DEFAULT_VOLUME_RULES[ruleNeighborhood];
  const seedPatternId = state.seedPatternId ?? defaults.seedPatternId;
  const seedRegion = clampVolumeSeedRegion(
    {
      ...createFullVolumeSeedRegion(gridDimensions),
      ...state.seedRegion,
    },
    gridDimensions,
  );
  const seedDimensions = volumeSeedRegionDimensions(
    seedRegion,
    gridDimensions,
  );

  return {
    ...defaults,
    ...state,
    rule: {
      ...defaultRule,
      ...state.rule,
      birth: state.rule?.birth
        ? [...state.rule.birth]
        : [...defaultRule.birth],
      survival: state.rule?.survival
        ? [...state.rule.survival]
        : [...defaultRule.survival],
    },
    ruleNeighborhood,
    seedPatternId,
    seedParameters: mergeParameterValues(
      getDefaultVolumeSeedParameters(seedPatternId, seedDimensions),
      state.seedParameters,
    ),
    seedRegion,
    lineages: (state.lineages ?? defaults.lineages).map(
      (lineage) => ({ ...lineage }),
    ),
    ageGradientStops: cloneGradientStops(
      state.ageGradientStops ?? defaults.ageGradientStops,
    ),
    refractoryGradientStops: cloneGradientStops(
      state.refractoryGradientStops ?? defaults.refractoryGradientStops,
    ),
  };
}

function cloneGradientStops(stops: InstrumentSnapshotGradientStop[]) {
  return stops.map(
    ([color, position]): InstrumentSnapshotGradientStop => [color, position],
  );
}

function mergeParameterValues(
  defaults: VolumeInstrumentSnapshotState['seedParameters'],
  overrides: Partial<VolumeInstrumentSnapshotState['seedParameters']>
    | undefined,
) {
  const parameters = { ...defaults };

  for (const [key, value] of Object.entries(overrides ?? {})) {
    if (value !== undefined) {
      parameters[key] = value;
    }
  }

  return parameters;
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
