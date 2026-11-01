import type { CellShape } from '../../constants/cellShapes';
import type { CellSizingMode } from '../../constants/cellSizing';

export function cellShapeToUniform(shape: CellShape) {
  switch (shape) {
    case 'diamond':
      return 1;
    case 'circle':
      return 2;
    case 'cross':
      return 3;
    default:
      return 0;
  }
}

export function cellSizingModeToUniform(mode: CellSizingMode) {
  switch (mode) {
    case 'grow':
      return 1;
    case 'shrink':
      return 2;
    case 'pulse':
      return 3;
    default:
      return 0;
  }
}

function smoothCellSizingUnit(value: number) {
  const normalizedValue = Math.min(1, Math.max(0, value));

  return normalizedValue * normalizedValue * (3 - 2 * normalizedValue);
}

// CPU copy of the GLSL curve below, used by control previews.
// Keep both versions identical.
export function cellSizingFactor(mode: CellSizingMode, phase: number) {
  switch (mode) {
    case 'grow':
      return smoothCellSizingUnit(phase);
    case 'shrink':
      return 1 - smoothCellSizingUnit(phase);
    case 'pulse':
      return smoothCellSizingUnit(
        1 - Math.abs(2 * Math.min(1, Math.max(0, phase)) - 1),
      );
    default:
      return 1;
  }
}

export function cellSizingValue(
  mode: CellSizingMode,
  minimum: number,
  maximum: number,
  phase: number,
) {
  return minimum + (maximum - minimum) * cellSizingFactor(mode, phase);
}

export const cellSizingFactorShader = /* glsl */ `
float smoothCellSizingUnit(float value) {
  float normalizedValue = clamp(value, 0.0, 1.0);

  return normalizedValue * normalizedValue * (
    3.0 - 2.0 * normalizedValue
  );
}

float cellSizingFactor(float mode, float phase) {
  if (mode < 0.5) {
    return 1.0;
  }

  if (mode < 1.5) {
    return smoothCellSizingUnit(phase);
  }

  if (mode < 2.5) {
    return 1.0 - smoothCellSizingUnit(phase);
  }

  float pulse = 1.0 - abs(2.0 * clamp(phase, 0.0, 1.0) - 1.0);

  return smoothCellSizingUnit(pulse);
}

float cellSizingValueFor(float mode, vec2 valueRange, float phase) {
  return mix(valueRange.x, valueRange.y, cellSizingFactor(mode, phase));
}
`;

export const cellFillMaskShader = /* glsl */ `
float cellFillMaskFor(
  float fill,
  vec2 worldUv,
  vec2 gridSize,
  float cellShape
) {
  float safeFill = clamp(fill, 0.0, 1.0);

  if (cellShape < 0.5 && safeFill > 0.999) {
    return 1.0;
  }

  vec2 cellUv = fract(worldUv * gridSize);
  vec2 centeredCellUv = abs(cellUv - vec2(0.5));
  float halfFill = safeFill * 0.5;
  float insideCell;

  if (cellShape < 0.5) {
    insideCell =
      step(centeredCellUv.x, halfFill) *
      step(centeredCellUv.y, halfFill);
  } else if (cellShape < 1.5) {
    insideCell = step(
      centeredCellUv.x + centeredCellUv.y,
      halfFill
    );
  } else if (cellShape < 2.5) {
    insideCell = step(
      dot(centeredCellUv, centeredCellUv),
      halfFill * halfFill
    );
  } else {
    float halfArm = halfFill * 0.4;
    float horizontalArm =
      step(centeredCellUv.x, halfFill) *
      step(centeredCellUv.y, halfArm);
    float verticalArm =
      step(centeredCellUv.x, halfArm) *
      step(centeredCellUv.y, halfFill);
    insideCell = min(1.0, horizontalArm + verticalArm);
  }

  return insideCell;
}

vec3 applyCellFillMask(
  vec4 sourceColor,
  vec2 worldUv,
  vec2 gridSize,
  vec3 cellBackgroundColor,
  float cellShape
) {
  if (cellShape < 0.5 && sourceColor.a > 0.999) {
    return sourceColor.rgb;
  }

  float insideCell = cellFillMaskFor(
    sourceColor.a,
    worldUv,
    gridSize,
    cellShape
  );

  return mix(cellBackgroundColor, sourceColor.rgb, insideCell);
}
`;
