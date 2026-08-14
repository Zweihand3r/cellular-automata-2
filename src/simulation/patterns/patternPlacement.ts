import { clampInteger } from '../../utilities/numberUtils';

export type PatternPlacementMode = 'single' | 'tile';

export type PatternPlacementSettings = {
  gapX: number;
  gapY: number;
  mode: PatternPlacementMode;
  tileAreaHeight: number;
  tileAreaWidth: number;
  xOffset: number;
  yOffset: number;
};

export type PatternPlacementBounds = {
  height: number;
  width: number;
  x: number;
  y: number;
};

export type PatternPlacementInstance = {
  bounds: PatternPlacementBounds;
  index: number;
  x: number;
  y: number;
};

export const DEFAULT_PATTERN_PLACEMENT: PatternPlacementSettings = {
  gapX: 0,
  gapY: 0,
  mode: 'single',
  tileAreaHeight: 0,
  tileAreaWidth: 0,
  xOffset: 0,
  yOffset: 0,
};

export function normalizePatternPlacement(
  placement: Partial<PatternPlacementSettings> | undefined,
): PatternPlacementSettings {
  return {
    gapX: normalizeNonnegativeInteger(
      placement?.gapX,
      DEFAULT_PATTERN_PLACEMENT.gapX,
    ),
    gapY: normalizeNonnegativeInteger(
      placement?.gapY,
      DEFAULT_PATTERN_PLACEMENT.gapY,
    ),
    mode: placement?.mode === 'tile' ? 'tile' : 'single',
    tileAreaHeight: normalizeNonnegativeInteger(
      placement?.tileAreaHeight,
      DEFAULT_PATTERN_PLACEMENT.tileAreaHeight,
    ),
    tileAreaWidth: normalizeNonnegativeInteger(
      placement?.tileAreaWidth,
      DEFAULT_PATTERN_PLACEMENT.tileAreaWidth,
    ),
    xOffset: normalizeInteger(
      placement?.xOffset,
      DEFAULT_PATTERN_PLACEMENT.xOffset,
    ),
    yOffset: normalizeInteger(
      placement?.yOffset,
      DEFAULT_PATTERN_PLACEMENT.yOffset,
    ),
  };
}

export function visitPatternPlacements({
  patternHeight,
  patternWidth,
  placement,
  targetHeight,
  targetWidth,
  visit,
}: {
  patternHeight: number;
  patternWidth: number;
  placement: PatternPlacementSettings;
  targetHeight: number;
  targetWidth: number;
  visit: (instance: PatternPlacementInstance) => void;
}) {
  const safePatternWidth = Math.max(1, Math.floor(patternWidth));
  const safePatternHeight = Math.max(1, Math.floor(patternHeight));
  const safeTargetWidth = Math.max(1, Math.floor(targetWidth));
  const safeTargetHeight = Math.max(1, Math.floor(targetHeight));
  const normalizedPlacement = normalizePatternPlacement(placement);

  if (normalizedPlacement.mode === 'single') {
    visit({
      bounds: {
        height: safeTargetHeight,
        width: safeTargetWidth,
        x: 0,
        y: 0,
      },
      index: 0,
      x: Math.floor((safeTargetWidth - safePatternWidth) / 2)
        + normalizedPlacement.xOffset,
      y: Math.floor((safeTargetHeight - safePatternHeight) / 2)
        + normalizedPlacement.yOffset,
    });
    return;
  }

  const bounds = resolveTileAreaBounds(
    normalizedPlacement,
    safeTargetWidth,
    safeTargetHeight,
  );
  const strideX = safePatternWidth + normalizedPlacement.gapX;
  const strideY = safePatternHeight + normalizedPlacement.gapY;
  const columns = Math.max(
    1,
    Math.ceil((bounds.width + normalizedPlacement.gapX) / strideX),
  );
  const rows = Math.max(
    1,
    Math.ceil((bounds.height + normalizedPlacement.gapY) / strideY),
  );
  const tiledWidth = columns * safePatternWidth
    + (columns - 1) * normalizedPlacement.gapX;
  const tiledHeight = rows * safePatternHeight
    + (rows - 1) * normalizedPlacement.gapY;
  const startX = bounds.x + Math.floor((bounds.width - tiledWidth) / 2);
  const startY = bounds.y + Math.floor((bounds.height - tiledHeight) / 2);

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      visit({
        bounds,
        index: row * columns + column,
        x: startX + column * strideX,
        y: startY + row * strideY,
      });
    }
  }
}

function resolveTileAreaBounds(
  placement: PatternPlacementSettings,
  targetWidth: number,
  targetHeight: number,
): PatternPlacementBounds {
  const width = clampAreaSize(placement.tileAreaWidth, targetWidth);
  const height = clampAreaSize(placement.tileAreaHeight, targetHeight);
  const centeredX = Math.floor((targetWidth - width) / 2);
  const centeredY = Math.floor((targetHeight - height) / 2);
  const x = clampInteger(
    centeredX + placement.xOffset,
    0,
    targetWidth - width,
  );
  const y = clampInteger(
    centeredY + placement.yOffset,
    0,
    targetHeight - height,
  );

  return { height, width, x, y };
}

function clampAreaSize(value: number, targetSize: number) {
  const requestedSize = value <= 0 ? targetSize : value;

  return clampInteger(requestedSize, 1, targetSize);
}

function normalizeNonnegativeInteger(
  value: number | undefined,
  fallback: number,
) {
  return Math.max(0, normalizeInteger(value, fallback));
}

function normalizeInteger(value: number | undefined, fallback: number) {
  return Number.isFinite(value) ? Math.round(Number(value)) : fallback;
}
