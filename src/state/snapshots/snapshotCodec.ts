import {
  getVolumeMaxNeighborCount,
  MAX_VOLUME_GROUND_LIFT,
  MAX_VOLUME_RESOLUTION,
  MIN_VOLUME_GROUND_LIFT,
  MIN_VOLUME_RESOLUTION,
} from '../../constants/volumeDefaults';
import { MAX_BRUSH_SIZE_CELLS, MINIMUM_GRID_CELLS } from '../../constants/defaults';
import { MAX_GRID_DIMENSION } from '../../constants/grid';
import { MAX_CELL_SIZE, MIN_CELL_SIZE } from '../../constants/options';
import { MAX_LINEAGES } from '../../constants/lineages';
import {
  SEED_AGE_STAMP_MODES,
  SEED_AGE_STAMP_RANGE_RANGE,
  SEED_AGE_STAMP_REPEATS_RANGE,
} from '../../constants/seedOptions';
import {
  MAX_AGE_GRADIENT_STOPS,
  MAX_PHASE_LENGTH_STEPS,
} from '../../constants/visualPresets';
import {
  MAX_GLOW_RADIUS,
  MIN_GLOW_RADIUS,
} from '../../constants/visualEffects';
import {
  MAX_CELL_FILL,
  MIN_CELL_FILL,
} from '../../constants/cellSizing';
import { CELL_SHAPES } from '../../constants/cellShapes';
import {
  MIN_CELL_HEIGHT,
  MAX_CELL_HEIGHT,
  SURFACE_OPTIONS,
  SURFACE_COLOR_OPTIONS,
  MIN_SURFACE_SMOOTHNESS,
  MAX_SURFACE_SMOOTHNESS,
} from '../../constants/surface';
import {
  SCENE_SHADOW_OPTIONS,
  MIN_SCENE_PLATFORM_THICKNESS,
  MAX_SCENE_PLATFORM_THICKNESS,
  MIN_SCENE_PLATFORM_PADDING,
  MAX_SCENE_PLATFORM_PADDING,
  MIN_SCENE_NIGHT_AMOUNT,
  MAX_SCENE_NIGHT_AMOUNT,
} from '../../constants/scene';
import {
  MAX_FLY_CAMERA_ACCELERATION,
  MAX_FLY_CAMERA_BRAKING,
  MAX_FLY_CAMERA_SPEED,
  MIN_FLY_CAMERA_ACCELERATION,
  MIN_FLY_CAMERA_BRAKING,
  MIN_FLY_CAMERA_SPEED,
} from '../../constants/camera';
import { isPatternId } from '../../simulation/patterns/patternCatalog';
import { decodeEmbeddedPattern, isUserPatternId } from '../../simulation/patterns/userPattern';
import {
  CUSTOM_RULE_NEIGHBORHOOD_ID,
  getActiveRuleNeighborCount,
  getRuleNeighborhoodId,
  isEditableRuleNeighborhoodOffset,
  MAX_RULE_NEIGHBOR_COUNT,
  RULE_NEIGHBORHOODS,
  type RuleNeighborhoodMask,
} from '../../simulation/rules/ruleNeighborhood';
import {
  getRefractoryStateCount,
  MAX_RULE_STATE_COUNT,
  MIN_RULE_STATE_COUNT,
} from '../../simulation/rules/ruleStateCount';
import {
  RULE_SPLIT_CRACK_IRREGULARITY_MAX,
  RULE_SPLIT_CRACK_IRREGULARITY_MIN,
  RULE_SPLIT_CRACK_THICKNESS_MAX,
  RULE_SPLIT_CRACK_THICKNESS_MIN,
  RULE_SPLIT_LAYOUTS,
  RULE_SPLIT_LAYOUT_CENTER_MAX,
  RULE_SPLIT_LAYOUT_CENTER_MIN,
  RULE_SPLIT_LAYOUT_SIZE_MAX,
  RULE_SPLIT_LAYOUT_SIZE_MIN,
  RULE_SPLIT_LINE_ANGLE_MAX,
  RULE_SPLIT_LINE_ANGLE_MIN,
  RULE_SPLIT_LINE_POSITION_MAX,
  RULE_SPLIT_LINE_POSITION_MIN,
  RULE_SPLIT_MARBLE_WARP_MAX,
  RULE_SPLIT_MARBLE_WARP_MIN,
  RULE_SPLIT_ORGANIC_DENSITY_MAX,
  RULE_SPLIT_ORGANIC_DENSITY_MIN,
  RULE_SPLIT_ORGANIC_DETAIL_MAX,
  RULE_SPLIT_ORGANIC_DETAIL_MIN,
  RULE_SPLIT_ORGANIC_SCALE_MAX,
  RULE_SPLIT_ORGANIC_SCALE_MIN,
  RULE_SPLIT_ORGANIC_SEED_MAX,
  RULE_SPLIT_ORGANIC_SEED_MIN,
  RULE_SPLIT_PATTERN_ASPECTS,
  RULE_SPLIT_RING_SHAPES,
  RULE_SPLIT_PHASE_MAX,
  RULE_SPLIT_PHASE_MIN,
  RULE_SPLIT_SPIRAL_TWIST_MAX,
  RULE_SPLIT_SPIRAL_TWIST_MIN,
  RULE_SPLIT_SPOKE_COUNT_MAX,
  RULE_SPLIT_SPOKE_COUNT_MIN,
  RULE_SPLIT_THICKNESS_MAX,
  RULE_SPLIT_THICKNESS_MIN,
  RULE_SPLIT_WAVE_AMPLITUDE_MAX,
  RULE_SPLIT_WAVE_AMPLITUDE_MIN,
  RULE_SPLIT_WAVE_UNEVENNESS_MAX,
  RULE_SPLIT_WAVE_UNEVENNESS_MIN,
} from '../../simulation/rules/ruleSplit';
import {
  createSnapshotFromPartial,
  DEFAULT_INSTRUMENT_SNAPSHOT,
} from './defaultSnapshot';
import {
  INSTRUMENT_SNAPSHOT_VERSION,
  type InstrumentSnapshot,
  type PartialInstrumentSnapshot,
  type PartialVolumeInstrumentSnapshot,
} from './snapshotTypes';
import {
  createVolumeSnapshotFromPartial,
  DEFAULT_VOLUME_INSTRUMENT_SNAPSHOT,
} from './volumeInstrumentSnapshot';

const ENVELOPE_KEYS = new Set(['grid', 'state', 'type', 'version', 'userPatterns']);
const DYNAMIC_PARAMETER_PATHS = new Set([
  'state.customBrushParameters',
  'state.seedParameters',
]);

export function parseInstrumentSnapshotJson(value: string) {
  let parsedValue: unknown;

  try {
    parsedValue = JSON.parse(value);
  } catch {
    throw new Error('Snapshot JSON could not be parsed.');
  }

  return createInstrumentSnapshotFromUnknown(parsedValue);
}

export function createInstrumentSnapshotFromUnknown(
  value: unknown,
): InstrumentSnapshot {
  const partialSnapshot = validatePartialInstrumentSnapshot(value);
  const snapshot = partialSnapshot.type === '3d'
    ? createVolumeSnapshotFromPartial(partialSnapshot)
    : createSnapshotFromPartial(partialSnapshot);

  return validateInstrumentSnapshot(snapshot);
}

export function getInstrumentSnapshotKey(snapshot: InstrumentSnapshot) {
  return JSON.stringify(snapshot);
}

function validateInstrumentSnapshot(
  value: unknown,
): InstrumentSnapshot {
  if (!isRecord(value)) {
    throw new Error('Snapshot must be a JSON object.');
  }

  assertKnownKeys(value, ENVELOPE_KEYS, 'snapshot');
  assertRequiredKeys(
    value,
    new Set(['state', 'type', 'version']),
    'snapshot',
  );

  if (value.type !== '2d' && value.type !== '3d') {
    throw new Error('Snapshot type must be "2d" or "3d".');
  }

  if (value.version !== INSTRUMENT_SNAPSHOT_VERSION) {
    throw new Error(
      `Snapshot version ${String(value.version)} is not supported; expected version ${INSTRUMENT_SNAPSHOT_VERSION}.`,
    );
  }

  if (!isRecord(value.state)) {
    throw new Error('Snapshot state must be an object.');
  }

  if (value.grid !== undefined && !isRecord(value.grid)) {
    throw new Error('Snapshot grid must be an object when provided.');
  }

  if (value.type === '3d') {
    if (value.userPatterns !== undefined) throw new Error('3D snapshots cannot contain user patterns.');
    validateVolumeGrid(value.grid);
    validateRecord(
      value.state,
      DEFAULT_VOLUME_INSTRUMENT_SNAPSHOT.state,
      'state',
    );
    validateVolumeEnums(value.state);
    validateSnapshotCollections(value.state, '3d');
    validateVolumeStateRelations(value.state);

    return value as unknown as InstrumentSnapshot;
  }

  validateFlatGrid(value.grid);
  validateRecord(
    value.state,
    DEFAULT_INSTRUMENT_SNAPSHOT.state,
    'state',
  );
  validateFlatEnums(value.state);
  validateSnapshotCollections(value.state, '2d');
  validateFlatStateRelations(value.state);
  validateUserPatternDependencies(value);

  return value as unknown as InstrumentSnapshot;
}

function validatePartialInstrumentSnapshot(
  value: unknown,
): PartialInstrumentSnapshot {
  if (!isRecord(value)) {
    throw new Error('Snapshot must be a JSON object.');
  }

  assertKnownKeys(value, ENVELOPE_KEYS, 'snapshot');
  assertRequiredKeys(value, new Set(['type', 'version']), 'snapshot');

  if (value.type !== '2d' && value.type !== '3d') {
    throw new Error('Snapshot type must be "2d" or "3d".');
  }

  if (value.version !== INSTRUMENT_SNAPSHOT_VERSION) {
    throw new Error(
      `Snapshot version ${String(value.version)} is not supported; expected version ${INSTRUMENT_SNAPSHOT_VERSION}.`,
    );
  }

  if (value.state !== undefined && !isRecord(value.state)) {
    throw new Error('Snapshot state must be an object when provided.');
  }

  if (value.grid !== undefined && !isRecord(value.grid)) {
    throw new Error('Snapshot grid must be an object when provided.');
  }

  if (value.type === '3d') {
    if (value.userPatterns !== undefined) throw new Error('3D snapshots cannot contain user patterns.');
    validateVolumeGrid(value.grid);

    if (value.state !== undefined) {
      validateRecord(
        value.state,
        DEFAULT_VOLUME_INSTRUMENT_SNAPSHOT.state,
        'state',
        false,
      );
      validateVolumeEnums(value.state);
      validateSnapshotCollections(value.state, '3d');
    }

    return value as unknown as PartialVolumeInstrumentSnapshot;
  }

  validateFlatGrid(value.grid);

  if (value.userPatterns !== undefined
    && (!Array.isArray(value.userPatterns) || value.userPatterns.length > 1)) {
    throw new Error('Invalid snapshot user pattern dependencies.');
  }

  if (value.state !== undefined) {
    validateRecord(
      value.state,
      DEFAULT_INSTRUMENT_SNAPSHOT.state,
      'state',
      false,
    );
    validateFlatEnums(value.state);
    validateSnapshotCollections(value.state, '2d');
  }

  return value as unknown as PartialInstrumentSnapshot;
}

function validateUserPatternDependencies(snapshot: Record<string, unknown>) {
  const patterns = snapshot.userPatterns;
  if (!Array.isArray(patterns) || patterns.length > 1) throw new Error('Invalid snapshot user pattern dependencies.');
  const state = snapshot.state as Record<string, unknown>;
  const patternId = (state.fixedBrushPattern as Record<string, unknown>).patternId;
  if (isUserPatternId(patternId)) {
    if (patterns.length !== 1 || decodeEmbeddedPattern(patterns[0]).metadata.definition.id !== patternId) {
      throw new Error('Snapshot must include its custom pattern brush payload.');
    }
  } else if (patterns.length > 0) {
    throw new Error('Snapshot contains an unused custom pattern payload.');
  }
}

function validateFlatGrid(value: unknown) {
  if (value === undefined) {
    return;
  }

  const grid = value as Record<string, unknown>;
  assertKnownKeys(
    grid,
    new Set(['cellSize', 'columns', 'rows']),
    'grid',
  );

  if (!Number.isInteger(grid.cellSize) || Number(grid.cellSize) < MIN_CELL_SIZE || Number(grid.cellSize) > MAX_CELL_SIZE) {
    throw new Error(`Snapshot grid.cellSize must be a whole number between ${MIN_CELL_SIZE} and ${MAX_CELL_SIZE}.`);
  }

  for (const key of ['columns', 'rows']) {
    if (!Number.isInteger(grid[key]) || Number(grid[key]) < MINIMUM_GRID_CELLS || Number(grid[key]) > MAX_GRID_DIMENSION) {
      throw new Error(`Snapshot grid.${key} must be a whole number between ${MINIMUM_GRID_CELLS} and ${MAX_GRID_DIMENSION}.`);
    }
  }
}

function validateVolumeGrid(value: unknown) {
  if (value === undefined) {
    return;
  }

  const grid = value as Record<string, unknown>;
  assertKnownKeys(
    grid,
    new Set(['depth', 'height', 'width']),
    'grid',
  );
  const dimensions = ['width', 'height', 'depth'].map((key) => grid[key]);

  if (!dimensions.every(Number.isInteger)) {
    throw new Error('3D snapshot dimensions must be whole numbers.');
  }

  const [width, height, depth] = dimensions as number[];

  if (width !== height || width !== depth) {
    throw new Error('Only cubic 3D snapshot dimensions are currently supported.');
  }

  if (width < MIN_VOLUME_RESOLUTION || width > MAX_VOLUME_RESOLUTION) {
    throw new Error(
      `3D snapshot resolution must be between ${MIN_VOLUME_RESOLUTION} and ${MAX_VOLUME_RESOLUTION}.`,
    );
  }
}

function validateRecord(
  value: unknown,
  template: Record<string, unknown>,
  path: string,
  requireAllKeys = true,
) {
  if (!isRecord(value)) {
    throw new Error(`Snapshot ${path} must be an object.`);
  }

  const templateKeys = new Set(Object.keys(template));

  assertKnownKeys(value, templateKeys, path);

  if (requireAllKeys) {
    assertRequiredKeys(value, templateKeys, path);
  }

  for (const [key, fieldValue] of Object.entries(value)) {
    const fieldPath = `${path}.${key}`;
    const templateValue = template[key];

    if (fieldPath === 'state.ruleNeighborhoodMask') {
      validateRuleNeighborhoodMask(fieldValue, fieldPath);
      continue;
    }

    if (
      fieldPath === 'state.rulePresetSource'
      || fieldPath === 'state.ruleSplit.secondaryRulePresetSource'
    ) {
      validateRulePresetSource(fieldValue, fieldPath);
      continue;
    }

    if (fieldPath === 'state.fixedBrushPattern') {
      validateFixedPatternSelection(fieldValue, fieldPath);
      continue;
    }

    if (fieldPath === 'state.ruleSplit.selector') {
      validateRuleSplitSelector(fieldValue, fieldPath);
      continue;
    }

    if (DYNAMIC_PARAMETER_PATHS.has(fieldPath)) {
      validateParameterRecord(fieldValue, fieldPath);
      continue;
    }

    validateValue(fieldValue, templateValue, fieldPath);
  }
}

function validateValue(
  value: unknown,
  template: unknown,
  path: string,
) {
  if (Array.isArray(template)) {
    if (!Array.isArray(value)) {
      throw new Error(`Snapshot ${path} must be an array.`);
    }

    if (isTupleTemplate(template)) {
      if (value.length !== template.length) {
        throw new Error(
          `Snapshot ${path} must contain ${template.length} values.`,
        );
      }

      value.forEach((item, index) => {
        validateValue(item, template[index], `${path}[${index}]`);
      });
      return;
    }

    const itemTemplate = template[0];

    if (itemTemplate !== undefined) {
      value.forEach((item, index) => {
        validateValue(item, itemTemplate, `${path}[${index}]`);
      });
    }
    return;
  }

  if (isRecord(template)) {
    validateRecord(value, template, path);
    return;
  }

  if (typeof value !== typeof template) {
    throw new Error(
      `Snapshot ${path} must be ${typeof template}.`,
    );
  }

  if (typeof value === 'number' && !Number.isFinite(value)) {
    throw new Error(`Snapshot ${path} must be a finite number.`);
  }
}

function isTupleTemplate(template: unknown[]) {
  return template.length > 1
    && new Set(template.map(getValueCategory)).size > 1;
}

function getValueCategory(value: unknown) {
  if (Array.isArray(value)) {
    return 'array';
  }

  if (isRecord(value)) {
    return 'record';
  }

  return typeof value;
}

function validateParameterRecord(value: unknown, path: string) {
  if (!isRecord(value)) {
    throw new Error(`Snapshot ${path} must be an object.`);
  }

  for (const [key, parameter] of Object.entries(value)) {
    if (typeof parameter !== 'number' && typeof parameter !== 'string') {
      throw new Error(
        `Snapshot ${path}.${key} must be a number or string.`,
      );
    }
  }
}

function validateRuleSplitSelector(value: unknown, path: string) {
  if (!isRecord(value)) {
    throw new Error(`Snapshot ${path} must be an object.`);
  }

  assertEnum(value, 'kind', ['analytic'], path);
  assertEnum(
    value,
    'layout',
    RULE_SPLIT_LAYOUTS,
    path,
  );

  const sharedKeys = ['kind', 'layout', 'inverted'];
  let selectorKeys: string[];

  switch (value.layout) {
    case 'line':
      selectorKeys = [...sharedKeys, 'angleDegrees', 'position'];
      break;
    case 'band':
      selectorKeys = [...sharedKeys, 'angleDegrees', 'position', 'width'];
      break;
    case 'wave':
      selectorKeys = [
        ...sharedKeys,
        'amplitude',
        'angleDegrees',
        'aspect',
        'phaseDegrees',
        'position',
        'wavelength',
      ];
      break;
    case 'ellipse':
    case 'rectangle':
    case 'diamond':
      selectorKeys = [
        ...sharedKeys,
        'centerX',
        'centerY',
        'height',
        'width',
      ];
      break;
    case 'rings':
      selectorKeys = [
        ...sharedKeys,
        'aspect',
        'centerX',
        'centerY',
        'phaseDegrees',
        'spacing',
        'thickness',
      ];
      break;
    case 'bands':
      selectorKeys = [
        ...sharedKeys,
        'angleDegrees',
        'aspect',
        'centerX',
        'centerY',
        'phaseDegrees',
        'spacing',
        'thickness',
      ];
      break;
    case 'spokes':
      selectorKeys = [
        ...sharedKeys,
        'aspect',
        'centerX',
        'centerY',
        'count',
        'rotationDegrees',
        'thickness',
        'twist',
      ];
      break;
    case 'clustered-noise':
      selectorKeys = [
        ...sharedKeys,
        'aspect',
        'density',
        'detail',
        'scale',
        'seedValue',
      ];
      break;
    case 'marble':
      selectorKeys = [
        ...sharedKeys,
        'aspect',
        'density',
        'detail',
        'scale',
        'seedValue',
        'warp',
      ];
      break;
    case 'cracks':
      selectorKeys = [
        ...sharedKeys,
        'aspect',
        'irregularity',
        'scale',
        'seedValue',
        'thickness',
      ];
      break;
    default:
      throw new Error(`Snapshot ${path}.layout is not supported.`);
  }

  const requiredKeys = new Set(selectorKeys);
  // Wave Unevenness and ring Shape came after those layouts were first
  // saved; a snapshot without them loads with the plain sine (unevenness 0)
  // or circles.
  const optionalKeys = value.layout === 'wave'
    ? ['unevenness']
    : value.layout === 'rings' ? ['shape'] : [];

  assertKnownKeys(value, new Set([...selectorKeys, ...optionalKeys]), path);
  assertRequiredKeys(value, requiredKeys, path);
  validateValue(value.inverted, false, `${path}.inverted`);

  const validateNumber = (
    key: string,
    minimum: number,
    maximum: number,
    wholeNumber = false,
  ) => {
    validateValue(value[key], 0, `${path}.${key}`);

    if (wholeNumber && !Number.isInteger(value[key])) {
      throw new Error(`Snapshot ${path}.${key} must be a whole number.`);
    }

    assertNumberInRange(
      value,
      key,
      minimum,
      maximum,
      path,
    );
  };

  const validateCenter = () => {
    for (const key of ['centerX', 'centerY']) {
      validateNumber(
        key,
        RULE_SPLIT_LAYOUT_CENTER_MIN,
        RULE_SPLIT_LAYOUT_CENTER_MAX,
      );
    }
  };

  const validateThickness = () => {
    validateNumber(
      'thickness',
      RULE_SPLIT_THICKNESS_MIN,
      RULE_SPLIT_THICKNESS_MAX,
    );
  };

  const validatePatternAspect = () => {
    assertEnum(value, 'aspect', RULE_SPLIT_PATTERN_ASPECTS, path);
  };

  const validateOrganicBaseFields = () => {
    validatePatternAspect();
    validateNumber(
      'scale',
      RULE_SPLIT_ORGANIC_SCALE_MIN,
      RULE_SPLIT_ORGANIC_SCALE_MAX,
    );
    validateNumber(
      'seedValue',
      RULE_SPLIT_ORGANIC_SEED_MIN,
      RULE_SPLIT_ORGANIC_SEED_MAX,
      true,
    );
  };

  const validateDensityOrganicFields = () => {
    validateOrganicBaseFields();
    validateNumber(
      'density',
      RULE_SPLIT_ORGANIC_DENSITY_MIN,
      RULE_SPLIT_ORGANIC_DENSITY_MAX,
    );
  };

  switch (value.layout) {
    case 'line':
    case 'band':
    case 'wave':
      validateNumber(
        'angleDegrees',
        RULE_SPLIT_LINE_ANGLE_MIN,
        RULE_SPLIT_LINE_ANGLE_MAX,
      );
      validateNumber(
        'position',
        RULE_SPLIT_LINE_POSITION_MIN,
        RULE_SPLIT_LINE_POSITION_MAX,
      );

      if (value.layout === 'band') {
        validateNumber(
          'width',
          RULE_SPLIT_LAYOUT_SIZE_MIN,
          RULE_SPLIT_LAYOUT_SIZE_MAX,
        );
      }

      if (value.layout === 'wave') {
        validatePatternAspect();
        validateNumber(
          'amplitude',
          RULE_SPLIT_WAVE_AMPLITUDE_MIN,
          RULE_SPLIT_WAVE_AMPLITUDE_MAX,
        );
        validateNumber(
          'phaseDegrees',
          RULE_SPLIT_PHASE_MIN,
          RULE_SPLIT_PHASE_MAX,
        );
        validateNumber(
          'wavelength',
          RULE_SPLIT_LAYOUT_SIZE_MIN,
          RULE_SPLIT_LAYOUT_SIZE_MAX,
        );

        if (value.unevenness !== undefined) {
          validateNumber(
            'unevenness',
            RULE_SPLIT_WAVE_UNEVENNESS_MIN,
            RULE_SPLIT_WAVE_UNEVENNESS_MAX,
          );
        }
      }
      return;
    case 'ellipse':
    case 'rectangle':
    case 'diamond':
      validateCenter();
      validateNumber(
        'height',
        RULE_SPLIT_LAYOUT_SIZE_MIN,
        RULE_SPLIT_LAYOUT_SIZE_MAX,
      );
      validateNumber(
        'width',
        RULE_SPLIT_LAYOUT_SIZE_MIN,
        RULE_SPLIT_LAYOUT_SIZE_MAX,
      );
      return;
    case 'rings':
      validatePatternAspect();
      validateCenter();
      if (value.shape !== undefined) {
        assertEnum(value, 'shape', RULE_SPLIT_RING_SHAPES, path);
      }
      validateNumber(
        'phaseDegrees',
        RULE_SPLIT_PHASE_MIN,
        RULE_SPLIT_PHASE_MAX,
      );
      validateNumber(
        'spacing',
        RULE_SPLIT_LAYOUT_SIZE_MIN,
        RULE_SPLIT_LAYOUT_SIZE_MAX,
      );
      validateThickness();
      return;
    case 'bands':
      validateNumber(
        'angleDegrees',
        RULE_SPLIT_LINE_ANGLE_MIN,
        RULE_SPLIT_LINE_ANGLE_MAX,
      );
      validatePatternAspect();
      validateCenter();
      validateNumber(
        'phaseDegrees',
        RULE_SPLIT_PHASE_MIN,
        RULE_SPLIT_PHASE_MAX,
      );
      validateNumber(
        'spacing',
        RULE_SPLIT_LAYOUT_SIZE_MIN,
        RULE_SPLIT_LAYOUT_SIZE_MAX,
      );
      validateThickness();
      return;
    case 'spokes':
      validatePatternAspect();
      validateCenter();
      validateNumber(
        'count',
        RULE_SPLIT_SPOKE_COUNT_MIN,
        RULE_SPLIT_SPOKE_COUNT_MAX,
        true,
      );
      validateNumber(
        'rotationDegrees',
        RULE_SPLIT_PHASE_MIN,
        RULE_SPLIT_PHASE_MAX,
      );
      validateThickness();
      validateNumber(
        'twist',
        RULE_SPLIT_SPIRAL_TWIST_MIN,
        RULE_SPLIT_SPIRAL_TWIST_MAX,
      );
      return;
    case 'clustered-noise':
    case 'marble':
      validateDensityOrganicFields();
      validateNumber(
        'detail',
        RULE_SPLIT_ORGANIC_DETAIL_MIN,
        RULE_SPLIT_ORGANIC_DETAIL_MAX,
      );

      if (value.layout === 'marble') {
        validateNumber(
          'warp',
          RULE_SPLIT_MARBLE_WARP_MIN,
          RULE_SPLIT_MARBLE_WARP_MAX,
        );
      }
      return;
    case 'cracks':
      validateOrganicBaseFields();
      validateNumber(
        'irregularity',
        RULE_SPLIT_CRACK_IRREGULARITY_MIN,
        RULE_SPLIT_CRACK_IRREGULARITY_MAX,
      );
      validateNumber(
        'thickness',
        RULE_SPLIT_CRACK_THICKNESS_MIN,
        RULE_SPLIT_CRACK_THICKNESS_MAX,
      );
  }
}

function validateVolumeEnums(value: unknown) {
  if (!isRecord(value)) {
    return;
  }

  assertEnum(value, 'worldShape', ['cube', 'sphere']);
  assertEnum(value, 'shadowQuality', SCENE_SHADOW_OPTIONS.map((option) => option.value));
  assertEnum(value, 'ruleNeighborhood', ['von-neumann-6', 'moore-26']);
  assertEnum(value, 'seedPatternId', [
    'noise',
    'plane-bands',
    'lattice',
    'shape',
  ]);
  assertEnum(value, 'seedAgeStampMode', SEED_AGE_STAMP_MODES);
  assertEnum(value, 'seedLineageStampMode', ['all', 'selected']);
  assertEnum(value, 'trailOnset', ['at-death', 'after-refractory']);
  validateCellSizingEnums(value);
}

function validateFlatEnums(value: unknown) {
  if (!isRecord(value)) {
    return;
  }

  assertEnum(value, 'displayMode', ['flat', 'spatial']);
  assertEnum(value, 'sceneForm', ['plane', 'planet']);
  assertEnum(value, 'sceneCameraProjection', ['perspective', 'orthographic']);
  assertEnum(value, 'sceneGroundMode', ['off', 'platform', 'endless']);
  assertEnum(value, 'surfaceType', SURFACE_OPTIONS.map((option) => option.value));
  assertEnum(value, 'surfaceColorMode', SURFACE_COLOR_OPTIONS.map((option) => option.value));
  assertEnum(value, 'sceneShadowQuality', SCENE_SHADOW_OPTIONS.map((option) => option.value));
  if (isRecord(value.surfaceHeights)) {
    for (const layer of ['living', 'refractory', 'trails']) {
      const profile = value.surfaceHeights[layer];
      if (isRecord(profile)) {
        assertEnum(profile, 'mode', layer === 'refractory'
          ? ['fixed', 'grow', 'shrink']
          : ['fixed', 'grow', 'shrink', 'pulse']);
      }
    }
  }
  assertEnum(
    value,
    'ruleNeighborhood',
    [
      ...RULE_NEIGHBORHOODS.map((neighborhood) => neighborhood.id),
      CUSTOM_RULE_NEIGHBORHOOD_ID,
    ],
  );
  assertEnum(value, 'seedPatternId', ['noise', 'lines', 'lattice', 'shape', 'spokes', 'contours']);
  assertEnum(
    value,
    'customBrushPatternId',
    ['noise', 'lines', 'lattice', 'shape', 'spokes', 'contours'],
  );
  assertEnum(value, 'seedAgeStampMode', SEED_AGE_STAMP_MODES);
  assertEnum(value, 'seedLineageStampMode', ['all', 'selected']);
  assertEnum(value, 'trailOnset', ['at-death', 'after-refractory']);
  assertEnum(value, 'brushApplicationMode', ['stroke', 'continuous']);
  assertEnum(value, 'brushStampMode', ['alive', 'trail', 'refractory']);
  assertEnum(value, 'brushShape', [
    'square',
    'diamond',
    'circle',
    'custom',
    'pattern',
  ]);
  assertEnum(value, 'planetAtmosphereMode', ['none', 'rim', 'haze', 'bulb']);
  assertEnum(value, 'cellShape', CELL_SHAPES);

  validateCellSizingEnums(value);
}

function validateCellSizingEnums(value: Record<string, unknown>) {
  if (isRecord(value.cellSizing)) {
    for (const layer of ['living', 'refractory', 'trails']) {
      const profile = value.cellSizing[layer];

      if (!isRecord(profile)) {
        continue;
      }

      assertEnum(
        profile,
        'mode',
        layer === 'refractory'
          ? ['fixed', 'grow', 'shrink']
          : ['fixed', 'grow', 'shrink', 'pulse'],
      );
    }
  }
}

function validateSnapshotCollections(
  value: unknown,
  type: '2d' | '3d',
) {
  if (!isRecord(value)) {
    return;
  }

  let lineageIds = (
    type === '3d'
      ? DEFAULT_VOLUME_INSTRUMENT_SNAPSHOT.state.lineages
      : DEFAULT_INSTRUMENT_SNAPSHOT.state.lineages
  ).map((lineage) => lineage.id);

  if (Array.isArray(value.lineages)) {
    if (value.lineages.length < 1 || value.lineages.length > MAX_LINEAGES) {
      throw new Error(
        `Snapshot state.lineages must contain 1–${MAX_LINEAGES} entries.`,
      );
    }

    lineageIds = value.lineages.map((lineage) => (
      Number(isRecord(lineage) ? lineage.id : Number.NaN)
    ));

    if (
      lineageIds.some((id) => (
        !Number.isInteger(id)
        || Number(id) < 0
        || Number(id) >= MAX_LINEAGES
      ))
      || new Set(lineageIds).size !== lineageIds.length
    ) {
      throw new Error(
        'Snapshot lineage IDs must be unique non-negative whole numbers.',
      );
    }
  }

  if (
    value.selectedLineageId !== undefined
    && (
      !Number.isInteger(value.selectedLineageId)
      || !lineageIds.includes(Number(value.selectedLineageId))
    )
  ) {
    throw new Error(
      'Snapshot state.selectedLineageId must match an available lineage.',
    );
  }

  const gradientKeys = [
    'ageGradientStops',
    'refractoryGradientStops',
    'trailGradientStops',
  ];

  for (const key of gradientKeys) {
    const stops = value[key];

    if (
      Array.isArray(stops)
      && (stops.length < 2 || stops.length > MAX_AGE_GRADIENT_STOPS)
    ) {
      throw new Error(
        `Snapshot state.${key} must contain 2–${MAX_AGE_GRADIENT_STOPS} stops.`,
      );
    }

    if (
      Array.isArray(stops)
      && stops.some((stop) => (
        Array.isArray(stop)
        && (
          Number(stop[1]) < 0
          || Number(stop[1]) > 100
        )
      ))
    ) {
      throw new Error(
        `Snapshot state.${key} positions must be between 0 and 100.`,
      );
    }
  }

  if (!isRecord(value.rule)) {
    return;
  }

  validateRuleStateCount(value.rule.stateCount);

  if (type === '3d') {
    validateRuleCounts(
      value.rule,
      getVolumeMaxNeighborCount(
        value.ruleNeighborhood === 'von-neumann-6'
          ? 'von-neumann-6'
          : 'moore-26',
      ),
    );
    return;
  }

  validateRuleCounts(
    value.rule,
    MAX_RULE_NEIGHBOR_COUNT,
  );
}

function validateFlatStateRelations(value: Record<string, unknown>) {
  validateSeedAgeStampRamp(value);
  assertNumberInRange(value, 'surfaceSmoothness', MIN_SURFACE_SMOOTHNESS, MAX_SURFACE_SMOOTHNESS);
  assertNumberInRange(value, 'surfaceColorSmoothness', MIN_SURFACE_SMOOTHNESS, MAX_SURFACE_SMOOTHNESS);
  assertNumberInRange(
    value, 'scenePlatformThickness',
    MIN_SCENE_PLATFORM_THICKNESS, MAX_SCENE_PLATFORM_THICKNESS,
  );
  assertNumberInRange(
    value, 'scenePlatformPadding',
    MIN_SCENE_PLATFORM_PADDING, MAX_SCENE_PLATFORM_PADDING,
  );
  assertNumberInRange(value, 'sceneNightAmount', MIN_SCENE_NIGHT_AMOUNT, MAX_SCENE_NIGHT_AMOUNT);
  assertWholeNumberInRange(
    value,
    'ageLength',
    1,
    MAX_PHASE_LENGTH_STEPS,
  );
  assertWholeNumberInRange(
    value,
    'trailLength',
    1,
    MAX_PHASE_LENGTH_STEPS,
  );
  assertWholeNumberInRange(value, 'brushSize', 1, MAX_BRUSH_SIZE_CELLS);
  assertWholeNumberInRange(
    value,
    'brushAgeStep',
    0,
    Number(value.ageLength),
  );
  assertWholeNumberInRange(
    value,
    'brushTrailStep',
    0,
    Number(value.trailLength),
  );

  const rule = value.rule as Record<string, unknown>;
  const secondaryRule = isRecord(value.ruleSplit)
    && value.ruleSplit.enabled === true
    && isRecord(value.ruleSplit.secondaryRule)
    ? value.ruleSplit.secondaryRule
    : null;
  const maximumActiveStateCount = Math.max(
    Number(rule.stateCount),
    Number(secondaryRule?.stateCount ?? rule.stateCount),
  );

  assertWholeNumberInRange(
    value,
    'brushRefractoryState',
    1,
    Math.max(1, getRefractoryStateCount(maximumActiveStateCount)),
  );
  assertWholeNumberInRange(
    value,
    'glowRadius',
    MIN_GLOW_RADIUS,
    MAX_GLOW_RADIUS,
  );
  assertNumberInRange(value, 'lineageMixAmount', 0, 1);
  assertNumberInRange(value, 'persistenceAmount', 0, 1);
  if (isRecord(value.cameraNavigation)) {
    assertNumberInRange(
      value.cameraNavigation,
      'speed',
      MIN_FLY_CAMERA_SPEED,
      MAX_FLY_CAMERA_SPEED,
      'state.cameraNavigation',
    );
    assertNumberInRange(
      value.cameraNavigation,
      'acceleration',
      MIN_FLY_CAMERA_ACCELERATION,
      MAX_FLY_CAMERA_ACCELERATION,
      'state.cameraNavigation',
    );
    assertNumberInRange(
      value.cameraNavigation,
      'braking',
      MIN_FLY_CAMERA_BRAKING,
      MAX_FLY_CAMERA_BRAKING,
      'state.cameraNavigation',
    );
  }
  if (isRecord(value.surfaceHeights)) {
    for (const layer of ['living', 'refractory', 'trails']) {
      const profile = value.surfaceHeights[layer];
      if (isRecord(profile)) {
        const path = `state.surfaceHeights.${layer}`;
        assertNumberInRange(profile, 'minHeight', MIN_CELL_HEIGHT, MAX_CELL_HEIGHT, path);
        assertNumberInRange(profile, 'maxHeight', Number(profile.minHeight), MAX_CELL_HEIGHT, path);
      }
    }
  }

  validateCellSizingRelations(value);

  const ruleNeighborhoodMask = value.ruleNeighborhoodMask as RuleNeighborhoodMask;
  const resolvedNeighborhood = getRuleNeighborhoodId(ruleNeighborhoodMask);

  if (value.ruleNeighborhood !== resolvedNeighborhood) {
    throw new Error(
      'Snapshot state.ruleNeighborhood must match state.ruleNeighborhoodMask.',
    );
  }

  validateRuleCounts(
    rule,
    getActiveRuleNeighborCount(ruleNeighborhoodMask),
  );

  if (
    isRecord(value.ruleSplit)
    && isRecord(value.ruleSplit.secondaryRule)
  ) {
    validateRuleStateCount(
      value.ruleSplit.secondaryRule.stateCount,
      'state.ruleSplit.secondaryRule.stateCount',
    );
    validateRuleCounts(
      value.ruleSplit.secondaryRule,
      getActiveRuleNeighborCount(ruleNeighborhoodMask),
      'state.ruleSplit.secondaryRule',
    );
  }

}

function validateVolumeStateRelations(value: Record<string, unknown>) {
  assertWholeNumberInRange(
    value,
    'ageLength',
    1,
    MAX_PHASE_LENGTH_STEPS,
  );
  assertWholeNumberInRange(
    value,
    'trailLength',
    1,
    MAX_PHASE_LENGTH_STEPS,
  );
  assertNumberInRange(value, 'lineageMixAmount', 0, 1);
  assertNumberInRange(value, 'groundLift', MIN_VOLUME_GROUND_LIFT, MAX_VOLUME_GROUND_LIFT);
  validateSeedAgeStampRamp(value);
  validateCellSizingRelations(value);
}

function validateSeedAgeStampRamp(value: Record<string, unknown>) {
  const ramp = value.seedAgeStampRamp;
  const path = 'state.seedAgeStampRamp';

  if (!isRecord(ramp)) {
    return;
  }

  for (const [key, [minimum, maximum]] of [
    ['repeats', SEED_AGE_STAMP_REPEATS_RANGE],
    ['range', SEED_AGE_STAMP_RANGE_RANGE],
  ] as const) {
    if (!Number.isInteger(ramp[key])) {
      throw new Error(`Snapshot ${path}.${key} must be a whole number.`);
    }

    assertNumberInRange(ramp, key, minimum, maximum, path);
  }
}

function validateCellSizingRelations(value: Record<string, unknown>) {
  if (!isRecord(value.cellSizing)) {
    return;
  }

  for (const layer of ['living', 'refractory', 'trails']) {
    const profile = value.cellSizing[layer];

    if (!isRecord(profile)) {
      continue;
    }

    assertNumberInRange(
      profile,
      'minFill',
      MIN_CELL_FILL,
      MAX_CELL_FILL,
      `state.cellSizing.${layer}`,
    );
    assertNumberInRange(
      profile,
      'maxFill',
      Number(profile.minFill),
      MAX_CELL_FILL,
      `state.cellSizing.${layer}`,
    );
  }
}

function validateRuleNeighborhoodMask(
  value: unknown,
  path: string,
) {
  if (!isRecord(value)) {
    throw new Error(`Snapshot ${path} must be an object.`);
  }

  assertKnownKeys(
    value,
    new Set(['offsets']),
    path,
  );
  assertRequiredKeys(value, new Set(['offsets']), path);

  if (!Array.isArray(value.offsets)) {
    throw new Error(
      `Snapshot ${path}.offsets must be an array.`,
    );
  }

  if (
    value.offsets.length < 1
    || value.offsets.length > MAX_RULE_NEIGHBOR_COUNT
  ) {
    throw new Error(
      `Snapshot ${path}.offsets must contain 1–${MAX_RULE_NEIGHBOR_COUNT} offsets.`,
    );
  }

  const offsetKeys = new Set<string>();

  for (const offset of value.offsets) {
    if (
      !Array.isArray(offset)
      || offset.length !== 2
      || !isEditableRuleNeighborhoodOffset(offset)
    ) {
      throw new Error(
        `Snapshot ${path} offsets must be unique [x, y] whole-number pairs between -2 and 2, excluding [0, 0].`,
      );
    }

    const offsetKey = `${String(offset[0])},${String(offset[1])}`;

    if (offsetKeys.has(offsetKey)) {
      throw new Error(`Snapshot ${path} offsets must be unique.`);
    }

    offsetKeys.add(offsetKey);
  }
}

function validateRulePresetSource(value: unknown, path: string) {
  if (value === null) {
    return;
  }

  if (!isRecord(value)) {
    throw new Error(`Snapshot ${path} must be an object or null.`);
  }

  assertKnownKeys(
    value,
    new Set(['id', 'name', 'neighborhoodId']),
    path,
  );
  assertRequiredKeys(
    value,
    new Set(['id', 'name', 'neighborhoodId']),
    path,
  );

  if (
    typeof value.id !== 'string'
    || value.id.trim().length === 0
    || typeof value.name !== 'string'
    || value.name.trim().length === 0
  ) {
    throw new Error(`Snapshot ${path} requires a non-empty id and name.`);
  }

  if (!RULE_NEIGHBORHOODS.some(
    (neighborhood) => neighborhood.id === value.neighborhoodId,
  )) {
    throw new Error(
      `Snapshot ${path}.neighborhoodId must identify a standard neighborhood.`,
    );
  }
}

function validateFixedPatternSelection(value: unknown, path: string) {
  if (!isRecord(value)) {
    throw new Error(`Snapshot ${path} must be an object.`);
  }

  assertKnownKeys(value, new Set(['patternId', 'transform']), path);
  assertRequiredKeys(value, new Set(['patternId', 'transform']), path);

  if (!isPatternId(value.patternId)) {
    throw new Error(`Snapshot ${path}.patternId is not supported.`);
  }

  if (!isRecord(value.transform)) {
    throw new Error(`Snapshot ${path}.transform must be an object.`);
  }

  assertKnownKeys(
    value.transform,
    new Set(['reflected', 'rotation']),
    `${path}.transform`,
  );
  assertRequiredKeys(
    value.transform,
    new Set(['reflected', 'rotation']),
    `${path}.transform`,
  );

  if (
    typeof value.transform.reflected !== 'boolean'
  ) {
    throw new Error(`Snapshot ${path}.transform.reflected must be boolean.`);
  }

  if (
    (
      !Number.isInteger(value.transform.rotation)
      || ![0, 1, 2, 3].includes(value.transform.rotation as number)
    )
  ) {
    throw new Error(`Snapshot ${path}.transform.rotation must be 0, 1, 2, or 3.`);
  }
}

function validateRuleStateCount(
  stateCount: unknown,
  path = 'state.rule.stateCount',
) {
  if (
    stateCount !== undefined
    && (
      !Number.isInteger(stateCount)
      || Number(stateCount) < MIN_RULE_STATE_COUNT
      || Number(stateCount) > MAX_RULE_STATE_COUNT
    )
  ) {
    throw new Error(
      `Snapshot ${path} must be between ${MIN_RULE_STATE_COUNT} and ${MAX_RULE_STATE_COUNT}.`,
    );
  }
}

function validateRuleCounts(
  rule: Record<string, unknown>,
  maxNeighborCount: number,
  path = 'state.rule',
) {
  for (const key of ['birth', 'survival']) {
    const counts = rule[key];

    if (
      Array.isArray(counts)
      && counts.some((count) => (
        !Number.isInteger(count)
        || Number(count) < 0
        || Number(count) > maxNeighborCount
      ))
    ) {
      throw new Error(
        `Snapshot ${path}.${key} must contain whole numbers between 0 and ${maxNeighborCount}.`,
      );
    }
  }
}

function assertWholeNumberInRange(
  record: Record<string, unknown>,
  key: string,
  minimum: number,
  maximum: number,
) {
  if (!Number.isInteger(record[key])) {
    throw new Error(`Snapshot state.${key} must be a whole number.`);
  }

  assertNumberInRange(record, key, minimum, maximum);
}

function assertNumberInRange(
  record: Record<string, unknown>,
  key: string,
  minimum: number,
  maximum: number,
  path = 'state',
) {
  const value = Number(record[key]);

  if (!Number.isFinite(value) || value < minimum || value > maximum) {
    throw new Error(
      `Snapshot ${path}.${key} must be between ${minimum} and ${maximum}.`,
    );
  }
}

function assertEnum(
  record: Record<string, unknown>,
  key: string,
  allowedValues: readonly string[],
  path = 'state',
) {
  if (
    key in record
    && (
      typeof record[key] !== 'string'
      || !allowedValues.includes(record[key])
    )
  ) {
    throw new Error(
      `Snapshot ${path}.${key} must be one of: ${allowedValues.join(', ')}.`,
    );
  }
}

function assertKnownKeys(
  value: Record<string, unknown>,
  allowedKeys: ReadonlySet<string>,
  path: string,
) {
  const unknownKey = Object.keys(value).find((key) => !allowedKeys.has(key));

  if (unknownKey) {
    throw new Error(`Snapshot ${path}.${unknownKey} is not supported.`);
  }
}

function assertRequiredKeys(
  value: Record<string, unknown>,
  requiredKeys: ReadonlySet<string>,
  path: string,
) {
  const missingKey = [...requiredKeys].find((key) => !(key in value));

  if (missingKey) {
    throw new Error(`Snapshot ${path}.${missingKey} is required.`);
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
