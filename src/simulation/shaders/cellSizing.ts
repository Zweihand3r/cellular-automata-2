import type { CellSizingMode } from '../../constants/cellSizing';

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

float cellFillFor(float mode, vec2 fillRange, float phase) {
  return mix(fillRange.x, fillRange.y, cellSizingFactor(mode, phase));
}
`;

export const cellFillMaskShader = /* glsl */ `
vec3 applyCellFillMask(
  vec4 sourceColor,
  vec2 worldUv,
  vec2 gridSize,
  vec3 cellBackgroundColor
) {
  float fill = clamp(sourceColor.a, 0.0, 1.0);

  if (fill > 0.999) {
    return sourceColor.rgb;
  }

  vec2 cellUv = fract(worldUv * gridSize);
  vec2 centeredCellUv = abs(cellUv - vec2(0.5));
  float insideCell =
    step(centeredCellUv.x, fill * 0.5) *
    step(centeredCellUv.y, fill * 0.5);

  return mix(cellBackgroundColor, sourceColor.rgb, insideCell);
}
`;
