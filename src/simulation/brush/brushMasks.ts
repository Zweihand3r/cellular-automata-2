import { createSeededRandom } from '../seeding/seedRandom';
import { evaluateSeedCell, getSeedPattern } from '../seeding/seedPatterns';
import type {
  SeedParameter,
  SeedParameterValue,
  SeedParameterValues,
  SeedPatternId,
} from '../seeding/seedTypes';
import type { BrushMaskData, CustomBrushSettings } from './brushTypes';
import type { BrushPrimitiveShape } from './brushTypes';

export const DEFAULT_CUSTOM_BRUSH_SETTINGS: CustomBrushSettings = {
  patternId: 'random',
  parameters: {
    density: 50,
  },
  seedValue: 'brush',
};

export function getBrushParameters(patternId: SeedPatternId, brushSize: number) {
  const gridMetrics = createBrushGridMetrics(brushSize);
  const parameters = getSeedPattern(patternId).getParameters(gridMetrics);

  if (patternId === 'shape') {
    return parameters.filter((parameter) =>
      parameter.id === 'shape' ||
      parameter.id === 'thickness' ||
      parameter.id === 'gap'
    );
  }

  return parameters;
}

export function getDefaultBrushParameters(patternId: SeedPatternId, brushSize: number) {
  return clampBrushParameters(
    patternId,
    Object.fromEntries(
      getBrushParameters(patternId, brushSize).map((parameter) => [
        parameter.id,
        parameter.defaultValue,
      ]),
    ),
    brushSize,
  );
}

export function clampBrushParameters(
  patternId: SeedPatternId,
  parameters: SeedParameterValues,
  brushSize: number,
) {
  const nextParameters: SeedParameterValues = {};

  for (const parameter of getBrushParameters(patternId, brushSize)) {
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

export function createBrushMask(settings: CustomBrushSettings, brushSize: number): BrushMaskData {
  const size = Math.max(1, Math.floor(brushSize));
  const data = new Uint8Array(size * size);
  const parameters = createBrushEvaluationParameters(settings.patternId, settings.parameters, size);
  const random = createSeededRandom(settings.seedValue);
  const center = Math.floor(size / 2);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const alive = evaluateSeedCell(settings.patternId, {
        x,
        y,
        localX: x,
        localY: y,
        centeredX: x - center,
        centeredY: y - center,
        gridCenteredX: x - center,
        gridCenteredY: y - center,
        boundsWidth: size,
        boundsHeight: size,
        gridWidth: size,
        gridHeight: size,
        parameters,
        seedValue: settings.seedValue,
        seededRandom: random,
      });

      data[y * size + x] = alive ? 255 : 0;
    }
  }

  return {
    width: size,
    height: size,
    data,
    key: createBrushMaskKey(settings, parameters, size),
  };
}

export function createPrimitiveBrushMask(
  shape: BrushPrimitiveShape,
  brushSize: number,
): BrushMaskData {
  const size = Math.max(1, Math.floor(brushSize));
  const data = new Uint8Array(size * size);
  const center = (size - 1) * 0.5;
  const radius = size <= 2 ? size * 0.5 : (size - 1) * 0.5;

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const deltaX = Math.abs(x - center);
      const deltaY = Math.abs(y - center);
      const active =
        shape === 'square'
          ? true
          : shape === 'diamond'
            ? deltaX + deltaY <= radius + 0.001
            : Math.hypot(deltaX, deltaY) <= radius + 0.001;

      data[y * size + x] = active ? 255 : 0;
    }
  }

  return {
    width: size,
    height: size,
    data,
    key: `primitive|${shape}|${size}`,
  };
}

function createBrushEvaluationParameters(
  patternId: SeedPatternId,
  parameters: SeedParameterValues,
  brushSize: number,
) {
  const clamped = clampBrushParameters(patternId, parameters, brushSize);

  if (patternId !== 'shape') {
    return clamped;
  }

  return {
    ...clamped,
    width: brushSize,
    height: brushSize,
    xOffset: 0,
    yOffset: 0,
  };
}

function createBrushGridMetrics(size: number) {
  const safeSize = Math.max(1, Math.floor(size));

  return {
    columns: safeSize,
    rows: safeSize,
    cellSize: 1,
    autoColumns: safeSize,
    autoRows: safeSize,
    maxColumns: safeSize,
    maxRows: safeSize,
  };
}

function clampNumberValue(value: number, parameter: Extract<SeedParameter, { type: 'number' }>) {
  const safeValue = Number.isFinite(value) ? value : parameter.defaultValue;
  const clamped = Math.min(parameter.max, Math.max(parameter.min, safeValue));

  return Math.round(clamped / (parameter.step ?? 1)) * (parameter.step ?? 1);
}

function createBrushMaskKey(
  settings: CustomBrushSettings,
  parameters: SeedParameterValues,
  brushSize: number,
) {
  return [
    brushSize,
    settings.patternId,
    settings.seedValue,
    ...Object.entries(parameters)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([id, value]) => `${id}:${formatParameterValue(value)}`),
  ].join('|');
}

function formatParameterValue(value: SeedParameterValue) {
  return typeof value === 'number' ? String(value) : value;
}
