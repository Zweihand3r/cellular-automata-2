import { clampInteger } from '../../utilities/numberUtils';

export type PatternPlacementMode = 'single' | 'repeat';

export type PatternPlacementSettings = {
  columns: number;
  gapX: number;
  gapY: number;
  mode: PatternPlacementMode;
  rows: number;
  xOffset: number;
  yOffset: number;
};

export type PatternAreaPlacementSettings = {
  areaHeight: number;
  areaWidth: number;
  gapX: number;
  gapY: number;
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

export type PatternPlacementOffsetRange = {
  max: number;
  min: number;
};

export const DEFAULT_PATTERN_PLACEMENT: PatternPlacementSettings = {
  columns: 1,
  gapX: 0,
  gapY: 0,
  mode: 'single',
  rows: 1,
  xOffset: 0,
  yOffset: 0,
};

export const DEFAULT_PATTERN_AREA_PLACEMENT: PatternAreaPlacementSettings = {
  areaHeight: 0,
  areaWidth: 0,
  gapX: 0,
  gapY: 0,
  xOffset: 0,
  yOffset: 0,
};

export function normalizePatternPlacement(
  placement: Partial<PatternPlacementSettings> | undefined,
): PatternPlacementSettings {
  return {
    columns: normalizePositiveInteger(
      placement?.columns,
      DEFAULT_PATTERN_PLACEMENT.columns,
    ),
    gapX: normalizeNonnegativeInteger(
      placement?.gapX,
      DEFAULT_PATTERN_PLACEMENT.gapX,
    ),
    gapY: normalizeNonnegativeInteger(
      placement?.gapY,
      DEFAULT_PATTERN_PLACEMENT.gapY,
    ),
    mode: placement?.mode === 'repeat' ? 'repeat' : 'single',
    rows: normalizePositiveInteger(
      placement?.rows,
      DEFAULT_PATTERN_PLACEMENT.rows,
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

export function clampPatternRepeatPlacement({
  patternHeight,
  patternWidth,
  placement,
  targetHeight,
  targetWidth,
}: {
  patternHeight: number;
  patternWidth: number;
  placement: PatternPlacementSettings;
  targetHeight: number;
  targetWidth: number;
}): PatternPlacementSettings {
  const normalized = normalizePatternPlacement(placement);
  const safePatternWidth = Math.max(1, Math.floor(patternWidth));
  const safePatternHeight = Math.max(1, Math.floor(patternHeight));
  const safeTargetWidth = Math.max(1, Math.floor(targetWidth));
  const safeTargetHeight = Math.max(1, Math.floor(targetHeight));
  const columns = clampInteger(
    normalized.columns,
    1,
    getMaxPatternRepeatCount(safePatternWidth, safeTargetWidth),
  );
  const rows = clampInteger(
    normalized.rows,
    1,
    getMaxPatternRepeatCount(safePatternHeight, safeTargetHeight),
  );
  const gapX = clampInteger(
    normalized.gapX,
    0,
    getMaxPatternRepeatGap(
      safePatternWidth,
      columns,
      safeTargetWidth,
    ),
  );
  const gapY = clampInteger(
    normalized.gapY,
    0,
    getMaxPatternRepeatGap(
      safePatternHeight,
      rows,
      safeTargetHeight,
    ),
  );
  const footprint = getPatternRepeatFootprint({
    columns,
    gapX,
    gapY,
    patternHeight: safePatternHeight,
    patternWidth: safePatternWidth,
    rows,
  });
  const xOffsetRange = getPatternPlacementOffsetRange(
    footprint.width,
    safeTargetWidth,
  );
  const yOffsetRange = getPatternPlacementOffsetRange(
    footprint.height,
    safeTargetHeight,
  );

  return {
    ...normalized,
    columns,
    gapX,
    gapY,
    rows,
    xOffset: clampInteger(
      normalized.xOffset,
      xOffsetRange.min,
      xOffsetRange.max,
    ),
    yOffset: clampInteger(
      normalized.yOffset,
      yOffsetRange.min,
      yOffsetRange.max,
    ),
  };
}

export function getMaxPatternRepeatCount(
  patternSize: number,
  targetSize: number,
) {
  const safePatternSize = Math.max(1, Math.floor(patternSize));
  const safeTargetSize = Math.max(1, Math.floor(targetSize));

  return Math.max(1, Math.floor(safeTargetSize / safePatternSize));
}

export function getMaxPatternRepeatGap(
  patternSize: number,
  count: number,
  targetSize: number,
) {
  const safePatternSize = Math.max(1, Math.floor(patternSize));
  const safeCount = Math.max(1, Math.floor(count));
  const safeTargetSize = Math.max(1, Math.floor(targetSize));

  if (safeCount <= 1) {
    return 0;
  }

  return Math.max(
    0,
    Math.floor(
      (safeTargetSize - safeCount * safePatternSize) / (safeCount - 1),
    ),
  );
}

export function getPatternRepeatFootprint({
  columns,
  gapX,
  gapY,
  patternHeight,
  patternWidth,
  rows,
}: {
  columns: number;
  gapX: number;
  gapY: number;
  patternHeight: number;
  patternWidth: number;
  rows: number;
}) {
  const safeColumns = Math.max(1, Math.floor(columns));
  const safeRows = Math.max(1, Math.floor(rows));
  const safePatternWidth = Math.max(1, Math.floor(patternWidth));
  const safePatternHeight = Math.max(1, Math.floor(patternHeight));
  const safeGapX = Math.max(0, Math.floor(gapX));
  const safeGapY = Math.max(0, Math.floor(gapY));

  return {
    height: safeRows * safePatternHeight + (safeRows - 1) * safeGapY,
    width: safeColumns * safePatternWidth + (safeColumns - 1) * safeGapX,
  };
}

export function getPatternPlacementOffsetRange(
  placementSize: number,
  targetSize: number,
): PatternPlacementOffsetRange {
  const safeTargetSize = Math.max(1, Math.floor(targetSize));
  const safePlacementSize = Math.max(1, Math.floor(placementSize));
  const centeredStart = Math.floor(
    (safeTargetSize - safePlacementSize) / 2,
  );
  const alignStart = -centeredStart;
  const alignEnd = safeTargetSize - safePlacementSize - centeredStart;
  const min = Math.min(alignStart, alignEnd);
  const max = Math.max(alignStart, alignEnd);

  return {
    min: min === 0 ? 0 : min,
    max: max === 0 ? 0 : max,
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
  const bounds = createTargetBounds(safeTargetWidth, safeTargetHeight);

  if (normalizedPlacement.mode === 'single') {
    visit({
      bounds,
      index: 0,
      x: Math.floor((safeTargetWidth - safePatternWidth) / 2)
        + normalizedPlacement.xOffset,
      y: Math.floor((safeTargetHeight - safePatternHeight) / 2)
        + normalizedPlacement.yOffset,
    });
    return;
  }

  const repeatPlacement = clampPatternRepeatPlacement({
    patternHeight: safePatternHeight,
    patternWidth: safePatternWidth,
    placement: normalizedPlacement,
    targetHeight: safeTargetHeight,
    targetWidth: safeTargetWidth,
  });
  const footprint = getPatternRepeatFootprint({
    columns: repeatPlacement.columns,
    gapX: repeatPlacement.gapX,
    gapY: repeatPlacement.gapY,
    patternHeight: safePatternHeight,
    patternWidth: safePatternWidth,
    rows: repeatPlacement.rows,
  });
  const startX = Math.floor((safeTargetWidth - footprint.width) / 2)
    + repeatPlacement.xOffset;
  const startY = Math.floor((safeTargetHeight - footprint.height) / 2)
    + repeatPlacement.yOffset;
  const strideX = safePatternWidth + repeatPlacement.gapX;
  const strideY = safePatternHeight + repeatPlacement.gapY;

  for (let row = 0; row < repeatPlacement.rows; row += 1) {
    for (let column = 0; column < repeatPlacement.columns; column += 1) {
      visit({
        bounds,
        index: row * repeatPlacement.columns + column,
        x: startX + column * strideX,
        y: startY + row * strideY,
      });
    }
  }
}

export function visitPatternAreaPlacements({
  patternHeight,
  patternWidth,
  placement,
  targetHeight,
  targetWidth,
  visit,
}: {
  patternHeight: number;
  patternWidth: number;
  placement: PatternAreaPlacementSettings;
  targetHeight: number;
  targetWidth: number;
  visit: (instance: PatternPlacementInstance) => void;
}) {
  const safePatternWidth = Math.max(1, Math.floor(patternWidth));
  const safePatternHeight = Math.max(1, Math.floor(patternHeight));
  const safeTargetWidth = Math.max(1, Math.floor(targetWidth));
  const safeTargetHeight = Math.max(1, Math.floor(targetHeight));
  const normalizedPlacement = normalizePatternAreaPlacement(placement);
  const bounds = resolvePatternAreaBounds(
    normalizedPlacement,
    safeTargetWidth,
    safeTargetHeight,
  );
  const strideX = safePatternWidth + normalizedPlacement.gapX;
  const strideY = safePatternHeight + normalizedPlacement.gapY;
  const effectiveXOffset = bounds.x
    - Math.floor((safeTargetWidth - bounds.width) / 2);
  const effectiveYOffset = bounds.y
    - Math.floor((safeTargetHeight - bounds.height) / 2);
  // Anchor to the target center so odd/even area sizes cannot shift the
  // lattice phase as the area or gap changes.
  const anchorX = Math.floor(
    (safeTargetWidth - safePatternWidth) / 2,
  ) + effectiveXOffset;
  const anchorY = Math.floor(
    (safeTargetHeight - safePatternHeight) / 2,
  ) + effectiveYOffset;
  const columnRange = getIntersectingLatticeRange(
    anchorX,
    strideX,
    safePatternWidth,
    bounds.x,
    bounds.width,
  );
  const rowRange = getIntersectingLatticeRange(
    anchorY,
    strideY,
    safePatternHeight,
    bounds.y,
    bounds.height,
  );
  let index = 0;

  for (let row = rowRange.min; row <= rowRange.max; row += 1) {
    for (
      let column = columnRange.min;
      column <= columnRange.max;
      column += 1
    ) {
      visit({
        bounds,
        index,
        x: anchorX + column * strideX,
        y: anchorY + row * strideY,
      });
      index += 1;
    }
  }
}

function normalizePatternAreaPlacement(
  placement: Partial<PatternAreaPlacementSettings> | undefined,
): PatternAreaPlacementSettings {
  return {
    areaHeight: normalizeNonnegativeInteger(
      placement?.areaHeight,
      DEFAULT_PATTERN_AREA_PLACEMENT.areaHeight,
    ),
    areaWidth: normalizeNonnegativeInteger(
      placement?.areaWidth,
      DEFAULT_PATTERN_AREA_PLACEMENT.areaWidth,
    ),
    gapX: normalizeNonnegativeInteger(
      placement?.gapX,
      DEFAULT_PATTERN_AREA_PLACEMENT.gapX,
    ),
    gapY: normalizeNonnegativeInteger(
      placement?.gapY,
      DEFAULT_PATTERN_AREA_PLACEMENT.gapY,
    ),
    xOffset: normalizeInteger(
      placement?.xOffset,
      DEFAULT_PATTERN_AREA_PLACEMENT.xOffset,
    ),
    yOffset: normalizeInteger(
      placement?.yOffset,
      DEFAULT_PATTERN_AREA_PLACEMENT.yOffset,
    ),
  };
}

function resolvePatternAreaBounds(
  placement: PatternAreaPlacementSettings,
  targetWidth: number,
  targetHeight: number,
): PatternPlacementBounds {
  const width = resolvePatternAreaSize(placement.areaWidth, targetWidth);
  const height = resolvePatternAreaSize(placement.areaHeight, targetHeight);
  const centeredX = Math.floor((targetWidth - width) / 2);
  const centeredY = Math.floor((targetHeight - height) / 2);
  const xRange = getPatternPlacementOffsetRange(width, targetWidth);
  const yRange = getPatternPlacementOffsetRange(height, targetHeight);
  const xOffset = clampInteger(
    placement.xOffset,
    xRange.min,
    xRange.max,
  );
  const yOffset = clampInteger(
    placement.yOffset,
    yRange.min,
    yRange.max,
  );

  return {
    height,
    width,
    x: centeredX + xOffset,
    y: centeredY + yOffset,
  };
}

function resolvePatternAreaSize(requestedSize: number, targetSize: number) {
  const effectiveSize = requestedSize <= 0 ? targetSize : requestedSize;

  return clampInteger(effectiveSize, 1, targetSize);
}

function getIntersectingLatticeRange(
  anchor: number,
  stride: number,
  patternSize: number,
  boundsStart: number,
  boundsSize: number,
) {
  const boundsEnd = boundsStart + boundsSize;

  return {
    min: Math.ceil((boundsStart - patternSize + 1 - anchor) / stride),
    max: Math.floor((boundsEnd - 1 - anchor) / stride),
  };
}

function createTargetBounds(
  width: number,
  height: number,
): PatternPlacementBounds {
  return { height, width, x: 0, y: 0 };
}

function normalizePositiveInteger(
  value: number | undefined,
  fallback: number,
) {
  return Math.max(1, normalizeInteger(value, fallback));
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
