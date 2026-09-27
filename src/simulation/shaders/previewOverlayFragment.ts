import { cellFillMaskShader } from './cellSizing';

export const previewOverlayFragmentShader = /* glsl */ `
uniform sampler2D sourceTexture;
uniform sampler2D previewMaskTexture;
uniform vec2 gridSize;
uniform vec2 previewCenter;
uniform vec2 previewMaskSize;
uniform float previewSize;
uniform float previewShape;
uniform float previewUseMask;
uniform vec2 viewportOrigin;
uniform float viewportZoom;
uniform vec2 fittedScale;
uniform vec3 backgroundColor;
uniform vec3 cellBackgroundColor;
uniform float cellShape;
varying vec2 vUv;

${cellFillMaskShader}

float squareMask(vec2 cell, vec2 previewMin, vec2 previewMax) {
  return
    step(previewMin.x, cell.x) *
    step(cell.x, previewMax.x) *
    step(previewMin.y, cell.y) *
    step(cell.y, previewMax.y);
}

float circleMask(vec2 cell, vec2 shapeCenter, float safeSize) {
  float radius = safeSize <= 2.0 ? safeSize * 0.5 : (safeSize - 1.0) * 0.5;

  return 1.0 - step(radius + 0.001, distance(cell, shapeCenter));
}

float diamondMask(vec2 cell, vec2 shapeCenter, float safeSize) {
  float radius = safeSize <= 2.0 ? safeSize * 0.5 : (safeSize - 1.0) * 0.5;
  vec2 delta = abs(cell - shapeCenter);

  return 1.0 - step(radius + 0.001, delta.x + delta.y);
}

float previewMask(vec2 cell, vec2 previewMin, vec2 previewMax, float safeSize) {
  vec2 shapeCenter = (previewMin + previewMax) * 0.5;

  if (previewShape < 0.5) {
    return squareMask(cell, previewMin, previewMax);
  }

  if (previewShape < 1.5) {
    return diamondMask(cell, shapeCenter, safeSize);
  }

  return circleMask(cell, shapeCenter, safeSize);
}

float customPreviewMask(vec2 cell, vec2 previewMin) {
  vec2 local = cell - previewMin;
  float insideMask =
    step(0.0, local.x) *
    step(local.x, previewMaskSize.x - 1.0) *
    step(0.0, local.y) *
    step(local.y, previewMaskSize.y - 1.0);

  if (insideMask < 0.5) {
    return 0.0;
  }

  vec2 maskUv = (local + 0.5) / previewMaskSize;

  return texture2D(previewMaskTexture, maskUv).r;
}

void main() {
  vec2 offset = (vec2(1.0) - fittedScale) * 0.5;
  vec2 fittedUv = (vUv - offset) / fittedScale;

  if (
    fittedUv.x < 0.0 ||
    fittedUv.x > 1.0 ||
    fittedUv.y < 0.0 ||
    fittedUv.y > 1.0
  ) {
    gl_FragColor = vec4(backgroundColor, 1.0);
    return;
  }

  vec2 worldUv = viewportOrigin + fittedUv / viewportZoom;
  vec4 sourceColor = texture2D(sourceTexture, worldUv);
  vec4 baseColor = vec4(
    applyCellFillMask(
      sourceColor,
      worldUv,
      gridSize,
      cellBackgroundColor,
      cellShape
    ),
    1.0
  );
  vec2 cell = floor(worldUv * gridSize);
  float safeSize = max(1.0, floor(previewSize));
  vec2 previewDimensions = previewUseMask > 0.5
    ? previewMaskSize
    : vec2(safeSize);
  vec2 previewMin = previewCenter - floor((previewDimensions - 1.0) * 0.5);
  vec2 previewMax = previewMin + previewDimensions - 1.0;
  float mask = previewUseMask > 0.5
    ? step(0.5, customPreviewMask(cell, previewMin) * 255.0)
    : previewMask(cell, previewMin, previewMax, safeSize);
  float innerSize = safeSize - 2.0;
  vec2 innerMin = previewCenter - floor((innerSize - 1.0) * 0.5);
  vec2 innerMax = innerMin + innerSize - 1.0;
  float innerMask = innerSize > 0.0 ? previewMask(cell, innerMin, innerMax, innerSize) : 0.0;
  float perimeter = previewUseMask > 0.5 ? mask : mask * (1.0 - innerMask);

  if (perimeter > 0.5) {
    gl_FragColor = vec4(1.0 - baseColor.rgb, 1.0);
    return;
  }

  gl_FragColor = baseColor;
}
`;
