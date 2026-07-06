import type { GridMetrics } from '../engine/engineTypes';
import { lerp } from '../../utilities/numberUtils';
import { randomFromSeed } from './seedRandom';
import type {
  SeedCellContext,
  SeedParameter,
  SeedParameterValues,
  SeedPatternDefinition,
  SeedPatternId,
} from './seedTypes';

export const DEFAULT_SEED_SETTINGS = {
  patternId: 'random' as SeedPatternId,
  seedValue: 'origin',
  parameters: {
    density: 34,
  },
};

export const SEED_PATTERNS: SeedPatternDefinition[] = [
  {
    id: 'random',
    name: 'Random',
    family: 'Random',
    description: 'Independent cells with controllable density.',
    stochastic: true,
    getParameters: () => [
      numberParameter('density', 'Density', 34, 1, 99, 1, '%'),
    ],
  },
  {
    id: 'clustered-noise',
    name: 'Clustered Noise',
    family: 'Random',
    description: 'Soft seeded noise that forms islands and cloudy gaps.',
    stochastic: true,
    getParameters: (grid) => [
      numberParameter('density', 'Density', 46, 1, 99, 1, '%'),
      numberParameter('scale', 'Scale', 8, 2, Math.max(2, Math.floor(minGridSide(grid) / 2))),
    ],
  },
  {
    id: 'lines',
    name: 'Lines',
    family: 'Lines',
    description: 'Repeating vertical, horizontal, or diagonal bands.',
    stochastic: false,
    getParameters: (grid) => [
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
      numberParameter('spacing', 'Spacing', 5, 1, Math.max(1, Math.floor(minGridSide(grid) / 2))),
      numberParameter('thickness', 'Thickness', 1, 1, Math.max(1, Math.floor(minGridSide(grid) / 2))),
      numberParameter('offset', 'Offset', 0, offsetMin(minGridSide(grid)), offsetMax(minGridSide(grid))),
      numberParameter('lineLength', 'Line Length', Math.max(1, Math.floor(grid.columns / 20)), 1, Math.max(1, Math.floor(grid.columns / 2))),
      numberParameter('gap', 'Gap', Math.max(1, Math.floor(grid.columns / 15)), 1, Math.max(1, Math.floor(grid.columns / 2))),
    ],
  },
  {
    id: 'mesh',
    name: 'Mesh',
    family: 'Lattice',
    description: 'Crossed line grids with independent axis controls.',
    stochastic: false,
    getParameters: (grid) => [
      numberParameter('xSpacing', 'X Spacing', 8, 1, Math.max(1, Math.floor(grid.columns / 2))),
      numberParameter('ySpacing', 'Y Spacing', 8, 1, Math.max(1, Math.floor(grid.rows / 2))),
      numberParameter('xThickness', 'X Thickness', 1, 1, Math.max(1, Math.floor(grid.columns / 2))),
      numberParameter('yThickness', 'Y Thickness', 1, 1, Math.max(1, Math.floor(grid.rows / 2))),
    ],
  },
  {
    id: 'checkered',
    name: 'Checkered',
    family: 'Lattice',
    description: 'Alternating blocks across the selected region.',
    stochastic: false,
    getParameters: (grid) => [
      numberParameter('cellWidth', 'Cell Width', 4, 1, Math.max(1, Math.floor(grid.columns / 2))),
      numberParameter('cellHeight', 'Cell Height', 4, 1, Math.max(1, Math.floor(grid.rows / 2))),
    ],
  },
  {
    id: 'rectangle-frame',
    name: 'Rectangle Frame',
    family: 'Geometry',
    description: 'A centered rectangle outline with adjustable border thickness.',
    stochastic: false,
    getParameters: (grid) => [
      numberParameter('width', 'Width', grid.columns, 2, Math.max(2, grid.columns)),
      numberParameter('height', 'Height', grid.rows, 2, Math.max(2, grid.rows)),
      numberParameter('thickness', 'Thickness', 1, 1, Math.max(1, Math.floor(minGridSide(grid) / 2))),
      numberParameter('xOffset', 'X Offset', 0, offsetMin(grid.columns), offsetMax(grid.columns)),
      numberParameter('yOffset', 'Y Offset', 0, offsetMin(grid.rows), offsetMax(grid.rows)),
    ],
  },
  {
    id: 'cross',
    name: 'Cross',
    family: 'Geometry',
    description: 'A centered cross with independently sized arms.',
    stochastic: false,
    getParameters: (grid) => [
      numberParameter('xOffset', 'X Offset', 0, offsetMin(grid.columns), offsetMax(grid.columns)),
      numberParameter('yOffset', 'Y Offset', 0, offsetMin(grid.rows), offsetMax(grid.rows)),
      numberParameter('width', 'Width', 1, 1, Math.max(1, Math.floor(grid.columns / 2))),
      numberParameter('height', 'Height', 1, 1, Math.max(1, Math.floor(grid.rows / 2))),
    ],
  },
];

export function getSeedPattern(patternId: SeedPatternId) {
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

export function evaluateSeedCell(patternId: SeedPatternId, context: SeedCellContext) {
  switch (patternId) {
    case 'clustered-noise':
      return evaluateClusteredNoise(context);
    case 'lines':
      return evaluateLines(context);
    case 'mesh':
      return evaluateMesh(context);
    case 'checkered':
      return evaluateCheckered(context);
    case 'rectangle-frame':
      return evaluateRectangleFrame(context);
    case 'cross':
      return evaluateCross(context);
    case 'random':
    default:
      return context.seededRandom() < numberValue(context.parameters, 'density') / 100;
  }
}

function evaluateClusteredNoise({ centeredX, centeredY, parameters, seedValue }: SeedCellContext) {
  const density = numberValue(parameters, 'density') / 100;
  const scale = Math.max(1, numberValue(parameters, 'scale'));
  const value = smoothNoise(seedValue, centeredX / scale, centeredY / scale);

  return value < density;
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
  const thickness = Math.min(spacing, Math.max(1, numberValue(parameters, 'thickness')));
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
  const xThickness = Math.min(xSpacing, Math.max(1, numberValue(parameters, 'xThickness')));
  const yThickness = Math.min(ySpacing, Math.max(1, numberValue(parameters, 'yThickness')));

  return (
    isInCenteredBand(centeredX, xSpacing + xThickness, xThickness) ||
    isInCenteredBand(centeredY, ySpacing + yThickness, yThickness)
  );
}

function evaluateCheckered({ centeredX, centeredY, parameters }: SeedCellContext) {
  const cellWidth = Math.max(1, numberValue(parameters, 'cellWidth'));
  const cellHeight = Math.max(1, numberValue(parameters, 'cellHeight'));

  return (centeredBlockIndex(centeredX, cellWidth) + centeredBlockIndex(centeredY, cellHeight)) % 2 === 0;
}

function evaluateRectangleFrame({ localX, localY, boundsWidth, boundsHeight, parameters }: SeedCellContext) {
  const width = Math.min(boundsWidth, Math.max(2, numberValue(parameters, 'width')));
  const height = Math.min(boundsHeight, Math.max(2, numberValue(parameters, 'height')));
  const thickness = Math.max(1, numberValue(parameters, 'thickness'));
  const left = Math.floor((boundsWidth - width) / 2 + numberValue(parameters, 'xOffset'));
  const top = Math.floor((boundsHeight - height) / 2 + numberValue(parameters, 'yOffset'));
  const right = left + width - 1;
  const bottom = top + height - 1;

  if (localX < left || localX > right || localY < top || localY > bottom) {
    return false;
  }

  return (
    localX - left < thickness ||
    right - localX < thickness ||
    localY - top < thickness ||
    bottom - localY < thickness
  );
}

function evaluateCross({ localX, localY, boundsWidth, boundsHeight, parameters }: SeedCellContext) {
  const centerX = Math.floor(boundsWidth / 2 + numberValue(parameters, 'xOffset'));
  const centerY = Math.floor(boundsHeight / 2 + numberValue(parameters, 'yOffset'));
  const width = Math.max(1, numberValue(parameters, 'width'));
  const height = Math.max(1, numberValue(parameters, 'height'));
  const inVerticalArm = Math.abs(localX - centerX) < Math.ceil(width / 2);
  const inHorizontalArm = Math.abs(localY - centerY) < Math.ceil(height / 2);

  return inVerticalArm || inHorizontalArm;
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
