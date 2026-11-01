export const viewportTransformShader = /* glsl */ `
uniform vec2 viewportOrigin;
uniform float viewportZoom;
uniform vec2 fittedScale;

vec2 viewportGridUv(vec2 screenUv) {
  vec2 fittedUv = (screenUv - 0.5) / fittedScale + 0.5;
  return viewportOrigin + fittedUv / viewportZoom;
}

bool outsideGridBounds(vec2 gridUv) {
  return gridUv.x < 0.0 || gridUv.x > 1.0 || gridUv.y < 0.0 || gridUv.y > 1.0;
}
`;
