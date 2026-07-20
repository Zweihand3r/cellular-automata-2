import type { GridMetrics } from '../engine/engineTypes';
import { lerp } from '../../utilities/numberUtils';
import { DEFAULT_SEED_AGE_STAMP_MODE } from '../../constants/seedOptions';
import { randomFromSeed } from './seedRandom';
import type {
  SeedCellContext,
  SeedParameter,
  SeedParameterValues,
  SeedPatternDefinition,
  SeedPatternId,
} from './seedTypes';

export const DEFAULT_SEED_SETTINGS = {
  ageStampMode: DEFAULT_SEED_AGE_STAMP_MODE,
  patternId: 'noise' as SeedPatternId,
  seedValue: 'origin',
  parameters: {
    density: 34,
    scale: 1,
  },
};

export const SEED_PATTERNS: SeedPatternDefinition[] = [
  {
    id: 'noise',
    name: 'Noise',
    description: 'Seeded noise ranging from independent cells to broad clusters.',
    stochastic: true,
    getParameters: (grid) => [
      numberParameter('density', 'Density', 34, 1, 99, 1, '%'),
      numberParameter('scale', 'Scale', 1, 1, Math.max(1, Math.floor(minGridSide(grid) / 2))),
    ],
  },
  {
    id: 'lines',
    name: 'Lines',
    description: 'Repeating vertical, horizontal, or diagonal bands.',
    stochastic: false,
    variantParameterId: 'direction',
    getParameters: (grid) => {
      const spacingMax = lineSpacingMax(grid);

      return [
        {
          type: 'select',
          id: 'direction',
          label: 'Direction',
          defaultValue: 'vertical',
          options: [
            { value: 'vertical', label: 'Vertical' },
            { value: 'horizontal', label: 'Horizontal' },
            { value: 'diagonal', label: 'Diagonal' },
            { value: 'wrapped', label: 'Wrapped' },
          ],
        },
        numberParameter('spacing', 'Spacing', 5, 1, spacingMax),
        numberParameter('thickness', 'Thickness', 1, 1, spacingMax),
        numberParameter('offset', 'Offset', 0, offsetMin(maxGridSide(grid)), offsetMax(maxGridSide(grid))),
        numberParameter('lineLength', 'Line Length', Math.max(1, Math.floor(grid.columns / 20)), 1, Math.max(1, Math.floor(grid.columns / 2))),
        numberParameter('gap', 'Gap', Math.max(1, Math.floor(grid.columns / 15)), 1, Math.max(1, Math.floor(grid.columns / 2))),
      ];
    },
  },
  {
    id: 'lattice',
    name: 'Lattice',
    description: 'Repeating mesh and checkered structures.',
    stochastic: false,
    variantParameterId: 'pattern',
    getParameters: (grid) => {
      const spacingMax = lineSpacingMax(grid);

      return [
        {
          type: 'select',
          id: 'pattern',
          label: 'Pattern',
          defaultValue: 'mesh',
          options: [
            { value: 'mesh', label: 'Mesh' },
            { value: 'checkered', label: 'Checkered' },
          ],
        },
        numberParameter('xSpacing', 'X Spacing', 8, 1, spacingMax),
        numberParameter('ySpacing', 'Y Spacing', 8, 1, spacingMax),
        numberParameter('xThickness', 'X Thickness', 1, 1, spacingMax),
        numberParameter('yThickness', 'Y Thickness', 1, 1, spacingMax),
        numberParameter('xOffset', 'X Offset', 0, offsetMin(grid.columns), offsetMax(grid.columns)),
        numberParameter('yOffset', 'Y Offset', 0, offsetMin(grid.rows), offsetMax(grid.rows)),
        numberParameter('cellWidth', 'Cell Width', 4, 1, Math.max(1, Math.floor(grid.columns / 2))),
        numberParameter('cellHeight', 'Cell Height', 4, 1, Math.max(1, Math.floor(grid.rows / 2))),
      ];
    },
  },
  {
    id: 'shape',
    name: 'Shape',
    description: 'A centered geometric shape with adjustable band thickness and gap.',
    stochastic: false,
    variantParameterId: 'shape',
    getParameters: (grid) => {
      const gapMax = Math.max(1, Math.floor(minGridSide(grid) / 2));

      return [
        shapeParameter(),
        numberParameter('width', 'Width', grid.columns, 2, Math.max(2, grid.columns)),
        numberParameter('height', 'Height', grid.rows, 2, Math.max(2, grid.rows)),
        numberParameter('thickness', 'Thickness', 1, 1, Math.max(1, Math.floor(minGridSide(grid) / 2))),
        numberParameter('gap', 'Gap', gapMax, 1, gapMax),
        numberParameter('xOffset', 'X Offset', 0, offsetMin(grid.columns), offsetMax(grid.columns)),
        numberParameter('yOffset', 'Y Offset', 0, offsetMin(grid.rows), offsetMax(grid.rows)),
      ];
    },
  },
];

export function getSeedPattern(patternId: SeedPatternId | string) {
  return SEED_PATTERNS.find((pattern) => pattern.id === patternId) ?? SEED_PATTERNS[0];
}

export function getDefaultSeedParameters(patternId: SeedPatternId, gridMetrics: GridMetrics) {
  return clampSeedParameters(
    patternId,
    Object.fromEntries(
      getSeedPattern(patternId).getParameters(gridMetrics).map((parameter) => [
        parameter.id,
        parameter.defaultValue,
      ]),
    ),
    gridMetrics,
  );
}

export function clampSeedParameters(
  patternId: SeedPatternId,
  parameters: SeedParameterValues,
  gridMetrics: GridMetrics,
) {
  const nextParameters: SeedParameterValues = {};

  for (const parameter of getSeedPattern(patternId).getParameters(gridMetrics)) {
    const value = parameters[parameter.id] ?? parameter.defaultValue;

    if (parameter.type === 'select') {
      nextParameters[parameter.id] = parameter.options.some((option) => option.value === value)
        ? value
        : parameter.defaultValue;
      continue;
    }

    nextParameters[parameter.id] = clampNumberValue(Number(value), parameter);
  }

  return nextParameters;
}

export function getVisibleSeedParameters(
  patternId: SeedPatternId,
  parameters: SeedParameterValues,
  controls: SeedParameter[],
) {
  if (patternId === 'lines') {
    const direction = String(parameters.direction ?? 'vertical');
    const visibleIds = direction === 'wrapped'
      ? new Set(['direction', 'lineLength', 'gap', 'thickness'])
      : new Set(['direction', 'spacing', 'thickness', 'offset']);

    return controls.filter((control) => visibleIds.has(control.id));
  }

  if (patternId === 'lattice') {
    const pattern = String(parameters.pattern ?? 'mesh');
    const visibleIds = pattern === 'checkered'
      ? new Set(['pattern', 'cellWidth', 'cellHeight'])
      : new Set([
          'pattern',
          'xSpacing',
          'ySpacing',
          'xThickness',
          'yThickness',
          'xOffset',
          'yOffset',
        ]);

    return controls.filter((control) => visibleIds.has(control.id));
  }

  return controls;
}

export function evaluateSeedCell(patternId: SeedPatternId, context: SeedCellContext) {
  switch (patternId) {
    case 'noise':
      return evaluateNoise(context);
    case 'lines':
      return evaluateLines(context);
    case 'lattice':
      return evaluateLattice(context);
    case 'shape':
      return evaluateShape(context);
    default:
      return false;
  }
}

function evaluateNoise({ centeredX, centeredY, parameters, seedValue }: SeedCellContext) {
  const density = numberValue(parameters, 'density') / 100;
  const scale = Math.max(1, numberValue(parameters, 'scale'));
  const value = smoothNoise(seedValue, centeredX / scale, centeredY / scale);

  return value < density;
}

function evaluateLattice(context: SeedCellContext) {
  return context.parameters.pattern === 'checkered'
    ? evaluateCheckered(context)
    : evaluateMesh(context);
}

function evaluateLines({ centeredX, centeredY, boundsWidth, parameters }: SeedCellContext) {
  const direction = String(parameters.direction ?? 'vertical');

  if (direction === 'wrapped') {
    return evaluateWrappedLines({
      centeredX,
      centeredY,
      boundsWidth,
      parameters,
    });
  }

  const spacing = Math.max(1, numberValue(parameters, 'spacing'));
  const thickness = Math.max(1, numberValue(parameters, 'thickness'));
  const offset = numberValue(parameters, 'offset');
  const position =
    direction === 'horizontal'
      ? centeredY
      : direction === 'diagonal'
        ? centeredX + centeredY
        : centeredX;

  return isInCenteredBand(position + offset, spacing + thickness, thickness);
}

type WrappedLineContext = Pick<
  SeedCellContext,
  'centeredX' | 'centeredY' | 'boundsWidth' | 'parameters'
>;

function evaluateWrappedLines({ centeredX, centeredY, boundsWidth, parameters }: WrappedLineContext) {
  const lineLength = Math.max(1, numberValue(parameters, 'lineLength'));
  const gap = Math.max(1, numberValue(parameters, 'gap'));
  const thickness = Math.max(1, numberValue(parameters, 'thickness'));
  const scanY = centeredBlockIndex(centeredY, thickness);
  const scanIndex = scanY * boundsWidth + centeredX;
  const value = modulo(scanIndex + Math.floor(lineLength / 2), lineLength + gap);

  return value < lineLength;
}

function evaluateMesh({ centeredX, centeredY, parameters }: SeedCellContext) {
  const xSpacing = Math.max(1, numberValue(parameters, 'xSpacing'));
  const ySpacing = Math.max(1, numberValue(parameters, 'ySpacing'));
  const xThickness = Math.max(1, numberValue(parameters, 'xThickness'));
  const yThickness = Math.max(1, numberValue(parameters, 'yThickness'));
  const xOffset = numberValue(parameters, 'xOffset');
  const yOffset = numberValue(parameters, 'yOffset');

  return (
    isInCenteredBand(centeredX - xOffset, xSpacing + xThickness, xThickness) ||
    isInCenteredBand(centeredY - yOffset, ySpacing + yThickness, yThickness)
  );
}

function evaluateCheckered({ centeredX, centeredY, parameters }: SeedCellContext) {
  const cellWidth = Math.max(1, numberValue(parameters, 'cellWidth'));
  const cellHeight = Math.max(1, numberValue(parameters, 'cellHeight'));

  return (centeredBlockIndex(centeredX, cellWidth) + centeredBlockIndex(centeredY, cellHeight)) % 2 === 0;
}

function evaluateShape({ localX, localY, boundsWidth, boundsHeight, parameters }: SeedCellContext) {
  const shape = String(parameters.shape ?? 'rectangle');
  const thickness = Math.max(1, numberValue(parameters, 'thickness'));
  const gap = Math.max(1, numberValue(parameters, 'gap'));

  if (shape === 'diamond') {
    return evaluateDiamondShape({
      localX,
      localY,
      boundsWidth,
      boundsHeight,
      parameters,
      thickness,
      gap,
    });
  }

  const inwardDistance = getShapeInwardDistance({
    localX,
    localY,
    boundsWidth,
    boundsHeight,
    parameters,
  });

  if (inwardDistance === null) {
    return false;
  }

  return modulo(Math.floor(inwardDistance), thickness + gap) < thickness;
}

type DiamondShapeContext = Pick<
  SeedCellContext,
  'localX' | 'localY' | 'boundsWidth' | 'boundsHeight' | 'parameters'
> & {
  thickness: number;
  gap: number;
};

function evaluateDiamondShape({
  localX,
  localY,
  boundsWidth,
  boundsHeight,
  parameters,
  thickness,
  gap,
}: DiamondShapeContext) {
  const bounds = getShapeBounds({ boundsWidth, boundsHeight, parameters });

  if (!bounds || !isInsideDiamond(localX, localY, bounds, 0)) {
    return false;
  }

  const maxInset = Math.floor(Math.min(bounds.width, bounds.height) / 2);
  let low = 0;
  let high = maxInset;
  let inwardLayer = 0;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);

    if (isInsideDiamond(localX, localY, bounds, mid)) {
      inwardLayer = mid;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return modulo(inwardLayer, thickness + gap) < thickness;
}

type ShapeDistanceContext = Pick<
  SeedCellContext,
  'localX' | 'localY' | 'boundsWidth' | 'boundsHeight' | 'parameters'
>;

type ShapeBoundsContext = Pick<
  SeedCellContext,
  'boundsWidth' | 'boundsHeight' | 'parameters'
>;

type ShapeBounds = {
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  height: number;
};

function getShapeInwardDistance({
  localX,
  localY,
  boundsWidth,
  boundsHeight,
  parameters,
}: ShapeDistanceContext) {
  const shape = String(parameters.shape ?? 'rectangle');
  const bounds = getShapeBounds({ boundsWidth, boundsHeight, parameters });

  if (
    !bounds ||
    localX < bounds.left ||
    localX > bounds.right ||
    localY < bounds.top ||
    localY > bounds.bottom
  ) {
    return null;
  }

  if (shape === 'ellipse') {
    return getEllipseInwardDistance(localX, localY, bounds.left, bounds.right, bounds.top, bounds.bottom);
  }

  return Math.min(localX - bounds.left, bounds.right - localX, localY - bounds.top, bounds.bottom - localY);
}

function getShapeBounds({ boundsWidth, boundsHeight, parameters }: ShapeBoundsContext): ShapeBounds | null {
  const width = Math.min(boundsWidth, Math.max(2, numberValue(parameters, 'width')));
  const height = Math.min(boundsHeight, Math.max(2, numberValue(parameters, 'height')));
  const left = Math.floor((boundsWidth - width) / 2 + numberValue(parameters, 'xOffset'));
  const top = Math.floor((boundsHeight - height) / 2 + numberValue(parameters, 'yOffset'));
  const right = left + width - 1;
  const bottom = top + height - 1;

  if (right < 0 || bottom < 0 || left >= boundsWidth || top >= boundsHeight) {
    return null;
  }

  return { left, right, top, bottom, width, height };
}

function isInsideDiamond(localX: number, localY: number, bounds: ShapeBounds, inset: number) {
  const left = bounds.left + inset;
  const right = bounds.right - inset;
  const top = bounds.top + inset;
  const bottom = bounds.bottom - inset;

  if (localX < left || localX > right || localY < top || localY > bottom) {
    return false;
  }

  const width = right - left + 1;
  const height = bottom - top + 1;
  const radiusX = width <= 2 ? width * 0.5 : (width - 1) * 0.5;
  const radiusY = height <= 2 ? height * 0.5 : (height - 1) * 0.5;
  const centerX = (left + right) * 0.5;
  const centerY = (top + bottom) * 0.5;
  const normalizedDistance =
    Math.abs(localX - centerX) / Math.max(0.5, radiusX) +
    Math.abs(localY - centerY) / Math.max(0.5, radiusY);

  return normalizedDistance <= 1 + 0.001;
}

function getEllipseInwardDistance(
  localX: number,
  localY: number,
  left: number,
  right: number,
  top: number,
  bottom: number,
) {
  const radiusX = Math.max(0.5, (right - left) / 2);
  const radiusY = Math.max(0.5, (bottom - top) / 2);
  const centerX = (left + right) / 2;
  const centerY = (top + bottom) / 2;
  const normalizedDistance = Math.hypot(
    (localX - centerX) / radiusX,
    (localY - centerY) / radiusY,
  );

  if (normalizedDistance > 1) {
    return null;
  }

  return (1 - normalizedDistance) * Math.min(radiusX, radiusY);
}

function smoothNoise(seedValue: string, x: number, y: number) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const tx = fade(x - x0);
  const ty = fade(y - y0);
  const top = lerp(
    randomFromSeed(seedValue, x0, y0),
    randomFromSeed(seedValue, x0 + 1, y0),
    tx,
  );
  const bottom = lerp(
    randomFromSeed(seedValue, x0, y0 + 1),
    randomFromSeed(seedValue, x0 + 1, y0 + 1),
    tx,
  );

  return lerp(top, bottom, ty);
}

function numberParameter(
  id: string,
  label: string,
  defaultValue: number,
  min: number,
  max: number,
  step = 1,
  unit?: string,
): SeedParameter {
  return {
    type: 'number',
    id,
    label,
    defaultValue: Math.round(defaultValue),
    min: Math.round(min),
    max: Math.max(Math.round(min), Math.round(max)),
    step,
    unit,
  };
}

function shapeParameter(): SeedParameter {
  return {
    type: 'select',
    id: 'shape',
    label: 'Shape',
    defaultValue: 'rectangle',
    options: [
      { value: 'rectangle', label: 'Rectangle' },
      { value: 'diamond', label: 'Diamond' },
      { value: 'ellipse', label: 'Ellipse' },
    ],
  };
}

function clampNumberValue(value: number, parameter: Extract<SeedParameter, { type: 'number' }>) {
  const safeValue = Number.isFinite(value) ? value : parameter.defaultValue;
  const clamped = Math.min(parameter.max, Math.max(parameter.min, safeValue));

  return Math.round(clamped / (parameter.step ?? 1)) * (parameter.step ?? 1);
}

function numberValue(parameters: SeedParameterValues, id: string) {
  return Number(parameters[id] ?? 0);
}

function minGridSide(grid: GridMetrics) {
  return Math.max(1, Math.min(grid.columns, grid.rows));
}

function maxGridSide(grid: GridMetrics) {
  return Math.max(1, Math.max(grid.columns, grid.rows));
}

function lineSpacingMax(grid: GridMetrics) {
  return Math.max(1, grid.columns + grid.rows);
}

function offsetMin(size: number) {
  return -offsetRadius(size);
}

function offsetMax(size: number) {
  return offsetRadius(size);
}

function offsetRadius(size: number) {
  return Math.max(0, Math.floor((size - 1) / 2));
}

function modulo(value: number, divisor: number) {
  return ((value % divisor) + divisor) % divisor;
}

function isInCenteredBand(position: number, period: number, thickness: number) {
  return modulo(position + Math.floor(thickness / 2), period) < thickness;
}

function centeredBlockIndex(position: number, size: number) {
  return Math.floor((position + Math.floor(size / 2)) / size);
}

function fade(value: number) {
  return value * value * (3 - 2 * value);
}
