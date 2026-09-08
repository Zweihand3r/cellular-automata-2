import type { PatternId } from '../../constants/patterns/patternDefinitions';
import { clampInteger } from '../../utilities/numberUtils';
import { CELL_STATE_ALIVE_BYTE, CELL_STATE_DEAD_BYTE } from '../cellState';
import { normalizeRuleStateCount } from '../rules/ruleStateCount';
import {
  DEFAULT_PATTERN_ID,
  getLoadedDecodedPattern,
  getPatternDefinition,
  isPatternId,
} from './patternCatalog';
import {
  clampPatternRepeatPlacement,
  DEFAULT_PATTERN_PLACEMENT,
  getPatternPlacementOffsetRange,
  getPatternRepeatFootprint,
  normalizePatternPlacement,
  type PatternPlacementSettings,
} from './patternPlacement';
import { getPatternDocumentedRule } from './patternRules';

export type PatternRotation = 0 | 1 | 2 | 3;

export type PatternTransform = {
  reflected: boolean;
  rotation: PatternRotation;
};

export type PatternTransformOperation =
  | 'rotate-clockwise'
  | 'rotate-counterclockwise'
  | 'flip-horizontal'
  | 'flip-vertical'
  | 'reset';

export type FixedPatternSelection = {
  patternId: PatternId;
  transform: PatternTransform;
};

export type FixedPatternSettings = FixedPatternSelection & {
  placement: PatternPlacementSettings;
};

export type FixedPatternStateMask = {
  data: Uint8Array;
  height: number;
  key: string;
  width: number;
};

export type FixedPatternOffsetRanges = {
  x: { min: number; max: number };
  y: { min: number; max: number };
};

export type PatternGridFit = {
  fits: boolean;
  overflowX: number;
  overflowY: number;
};

export type TransformedSourcePattern = {
  height: number;
  sourceStates: Uint8Array;
  width: number;
};

export const DEFAULT_PATTERN_TRANSFORM: PatternTransform = {
  reflected: false,
  rotation: 0,
};

export const DEFAULT_FIXED_PATTERN_SELECTION: FixedPatternSelection = {
  patternId: DEFAULT_PATTERN_ID,
  transform: DEFAULT_PATTERN_TRANSFORM,
};

export const DEFAULT_FIXED_PATTERN_SETTINGS: FixedPatternSettings = {
  ...DEFAULT_FIXED_PATTERN_SELECTION,
  placement: DEFAULT_PATTERN_PLACEMENT,
};

const transformedPatterns = new Map<string, TransformedSourcePattern>();
const stateMasks = new Map<string, FixedPatternStateMask>();

export function normalizeFixedPatternSelection(
  selection: {
    patternId?: unknown;
    transform?: Partial<PatternTransform>;
  } | undefined,
): FixedPatternSelection {
  return {
    patternId: isPatternId(selection?.patternId)
      ? selection.patternId
      : DEFAULT_FIXED_PATTERN_SELECTION.patternId,
    transform: normalizePatternTransform(selection?.transform),
  };
}

export function normalizeFixedPatternSettings(
  settings: {
    patternId?: unknown;
    placement?: Partial<PatternPlacementSettings>;
    transform?: Partial<PatternTransform>;
  } | undefined,
): FixedPatternSettings {
  return {
    ...normalizeFixedPatternSelection(settings),
    placement: normalizePatternPlacement(settings?.placement),
  };
}

export function applyPatternTransformOperation(
  transform: PatternTransform,
  operation: PatternTransformOperation,
): PatternTransform {
  const normalized = normalizePatternTransform(transform);

  switch (operation) {
    case 'reset':
      return { ...DEFAULT_PATTERN_TRANSFORM };
    case 'rotate-clockwise':
      return {
        ...normalized,
        rotation: modulo(normalized.rotation + 1, 4) as PatternRotation,
      };
    case 'rotate-counterclockwise':
      return {
        ...normalized,
        rotation: modulo(normalized.rotation - 1, 4) as PatternRotation,
      };
    case 'flip-horizontal':
      return {
        reflected: !normalized.reflected,
        rotation: modulo(-normalized.rotation, 4) as PatternRotation,
      };
    case 'flip-vertical':
      return {
        reflected: !normalized.reflected,
        rotation: modulo(2 - normalized.rotation, 4) as PatternRotation,
      };
  }
}

export function replaceFixedPatternSelection(
  settings: FixedPatternSettings,
  selection: FixedPatternSelection,
): FixedPatternSettings {
  const normalizedSettings = normalizeFixedPatternSettings(settings);

  return {
    ...normalizedSettings,
    ...normalizeFixedPatternSelection(selection),
    placement: {
      ...normalizedSettings.placement,
      xOffset: 0,
      yOffset: 0,
    },
  };
}

export function getFixedPatternFootprint(
  selection: FixedPatternSelection,
) {
  const normalized = normalizeFixedPatternSelection(selection);
  const definition = getPatternDefinition(normalized.patternId);
  const swapsAxes = normalized.transform.rotation % 2 === 1;

  return {
    height: swapsAxes ? definition.width : definition.height,
    width: swapsAxes ? definition.height : definition.width,
  };
}

export function getPatternGridFit(
  patternWidth: number,
  patternHeight: number,
  gridWidth: number,
  gridHeight: number,
): PatternGridFit {
  const safePatternWidth = Math.max(1, Math.floor(patternWidth));
  const safePatternHeight = Math.max(1, Math.floor(patternHeight));
  const safeGridWidth = Math.max(1, Math.floor(gridWidth));
  const safeGridHeight = Math.max(1, Math.floor(gridHeight));
  const overflowX = Math.max(0, safePatternWidth - safeGridWidth);
  const overflowY = Math.max(0, safePatternHeight - safeGridHeight);

  return {
    fits: overflowX === 0 && overflowY === 0,
    overflowX,
    overflowY,
  };
}

export function getFixedPatternOffsetRanges(
  settings: FixedPatternSettings,
  targetWidth: number,
  targetHeight: number,
): FixedPatternOffsetRanges {
  const footprint = getFixedPatternPlacementFootprint(
    settings,
    targetWidth,
    targetHeight,
  );

  return {
    x: getPatternPlacementOffsetRange(footprint.width, targetWidth),
    y: getPatternPlacementOffsetRange(footprint.height, targetHeight),
  };
}

export function clampFixedPatternPlacement(
  settings: FixedPatternSettings,
  targetWidth: number,
  targetHeight: number,
) {
  const normalized = normalizeFixedPatternSettings(settings);
  const footprint = getFixedPatternFootprint(normalized);

  if (normalized.placement.mode === 'repeat') {
    return {
      ...normalized,
      placement: clampPatternRepeatPlacement({
        patternHeight: footprint.height,
        patternWidth: footprint.width,
        placement: normalized.placement,
        targetHeight,
        targetWidth,
      }),
    };
  }

  const ranges = getFixedPatternOffsetRanges(
    normalized,
    targetWidth,
    targetHeight,
  );

  return {
    ...normalized,
    placement: {
      ...normalized.placement,
      xOffset: clampInteger(
        normalized.placement.xOffset,
        ranges.x.min,
        ranges.x.max,
      ),
      yOffset: clampInteger(
        normalized.placement.yOffset,
        ranges.y.min,
        ranges.y.max,
      ),
    },
  };
}

function getFixedPatternPlacementFootprint(
  settings: FixedPatternSettings,
  targetWidth: number,
  targetHeight: number,
) {
  const normalized = normalizeFixedPatternSettings(settings);
  const patternFootprint = getFixedPatternFootprint(normalized);

  if (normalized.placement.mode === 'single') {
    return patternFootprint;
  }

  const placement = clampPatternRepeatPlacement({
    patternHeight: patternFootprint.height,
    patternWidth: patternFootprint.width,
    placement: normalized.placement,
    targetHeight,
    targetWidth,
  });

  return getPatternRepeatFootprint({
    columns: placement.columns,
    gapX: placement.gapX,
    gapY: placement.gapY,
    patternHeight: patternFootprint.height,
    patternWidth: patternFootprint.width,
    rows: placement.rows,
  });
}

export function createFixedPatternStateMask(
  selection: FixedPatternSelection,
  targetStateCount: number,
): FixedPatternStateMask {
  const normalized = normalizeFixedPatternSelection(selection);
  const safeTargetStateCount = normalizeRuleStateCount(targetStateCount);
  const key = createSelectionKey(normalized, safeTargetStateCount);
  const cached = stateMasks.get(key);

  if (cached) {
    return cached;
  }

  const definition = getPatternDefinition(normalized.patternId);
  const documentedRule = getPatternDocumentedRule(definition);
  const pattern = getTransformedSourcePattern(normalized);

  if (pattern.sourceStates.some(
    (state) => state >= documentedRule.stateCount,
  )) {
    throw new Error(
      `Pattern ${definition.name} contains a state outside its documented C${documentedRule.stateCount} rule.`,
    );
  }

  const data = new Uint8Array(pattern.sourceStates.length);

  // RLE rows are top-down, while data-texture row zero is sampled at the
  // bottom of the grid. Keep transforms in RLE space and flip only when
  // producing this engine-facing mask.
  for (let engineY = 0; engineY < pattern.height; engineY += 1) {
    const sourceY = pattern.height - 1 - engineY;

    for (let x = 0; x < pattern.width; x += 1) {
      const sourceState = pattern.sourceStates[
        sourceY * pattern.width + x
      ];

      data[engineY * pattern.width + x] = mapPatternSourceStateToEngine(
        sourceState,
        documentedRule.stateCount,
        safeTargetStateCount,
      );
    }
  }
  const mask = {
    data,
    height: pattern.height,
    key,
    width: pattern.width,
  };

  stateMasks.set(key, mask);
  return mask;
}

export function mapPatternSourceStateToEngine(
  sourceState: number,
  documentedStateCount: number,
  targetStateCount: number,
) {
  const safeSourceState = Math.max(0, Math.floor(sourceState));

  if (safeSourceState === 0) {
    return CELL_STATE_DEAD_BYTE;
  }

  if (safeSourceState === 1) {
    return CELL_STATE_ALIVE_BYTE;
  }

  const sourceRefractoryCount = normalizeRuleStateCount(
    documentedStateCount,
  ) - 2;
  const targetRefractoryCount = normalizeRuleStateCount(targetStateCount) - 2;

  if (targetRefractoryCount <= 0) {
    return CELL_STATE_DEAD_BYTE;
  }

  const sourceCountdown = documentedStateCount - safeSourceState;

  if (sourceCountdown < 1 || sourceCountdown > sourceRefractoryCount) {
    throw new Error(
      `Pattern source state ${safeSourceState} is invalid for C${documentedStateCount}.`,
    );
  }

  if (sourceRefractoryCount <= 1) {
    return targetRefractoryCount;
  }

  const remainingProgress = (sourceCountdown - 1)
    / (sourceRefractoryCount - 1);

  return Math.round(
    1 + remainingProgress * (targetRefractoryCount - 1),
  );
}

export function getTransformedSourcePattern(
  selection: FixedPatternSelection,
): TransformedSourcePattern {
  const normalized = normalizeFixedPatternSelection(selection);
  const key = createSelectionKey(normalized);
  const cached = transformedPatterns.get(key);

  if (cached) {
    return cached;
  }

  const decoded = getLoadedDecodedPattern(normalized.patternId);
  const reflectedStates = normalized.transform.reflected
    ? reflectSourceStatesHorizontally(
        decoded.sourceStates,
        decoded.width,
        decoded.height,
      )
    : decoded.sourceStates;
  const transformed = rotateSourceStates(
    reflectedStates,
    decoded.width,
    decoded.height,
    normalized.transform.rotation,
  );

  transformedPatterns.set(key, transformed);
  return transformed;
}

function reflectSourceStatesHorizontally(
  sourceStates: Uint8Array,
  width: number,
  height: number,
) {
  const reflected = new Uint8Array(sourceStates.length);

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      reflected[y * width + (width - 1 - x)] = sourceStates[y * width + x];
    }
  }

  return reflected;
}

function rotateSourceStates(
  sourceStates: Uint8Array,
  width: number,
  height: number,
  rotation: PatternRotation,
): TransformedSourcePattern {
  if (rotation === 0) {
    return { height, sourceStates, width };
  }

  const transformedWidth = rotation % 2 === 0 ? width : height;
  const transformedHeight = rotation % 2 === 0 ? height : width;
  const transformedStates = new Uint8Array(sourceStates.length);

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const sourceState = sourceStates[y * width + x];
      let transformedX: number;
      let transformedY: number;

      if (rotation === 1) {
        transformedX = height - 1 - y;
        transformedY = x;
      } else if (rotation === 2) {
        transformedX = width - 1 - x;
        transformedY = height - 1 - y;
      } else {
        transformedX = y;
        transformedY = width - 1 - x;
      }

      transformedStates[
        transformedY * transformedWidth + transformedX
      ] = sourceState;
    }
  }

  return {
    height: transformedHeight,
    sourceStates: transformedStates,
    width: transformedWidth,
  };
}

function normalizePatternTransform(
  transform: Partial<PatternTransform> | undefined,
): PatternTransform {
  const requestedRotation = Number(transform?.rotation);
  const rotation = Number.isFinite(requestedRotation)
    ? modulo(Math.round(requestedRotation), 4) as PatternRotation
    : DEFAULT_PATTERN_TRANSFORM.rotation;

  return {
    reflected: transform?.reflected === true,
    rotation,
  };
}

function createSelectionKey(
  selection: FixedPatternSelection,
  stateCount?: number,
) {
  return [
    selection.patternId,
    selection.transform.rotation,
    selection.transform.reflected ? 1 : 0,
    stateCount,
  ].filter((value) => value !== undefined).join('|');
}

function modulo(value: number, divisor: number) {
  return ((value % divisor) + divisor) % divisor;
}
