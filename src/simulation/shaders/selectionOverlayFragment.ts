export const selectionOverlayFragmentShader = /* glsl */ `
uniform vec2 gridSize;
uniform vec2 selectionMin;
uniform vec2 selectionSize;
uniform bool resizeHandleVisible;
uniform float resizeHandleSize;
uniform float resizeHandleInset;
uniform float resizeHandleStroke;
uniform vec2 viewportOrigin;
uniform float viewportZoom;
uniform vec2 fittedScale;
varying vec2 vUv;

float resizeHandleDistance(vec2 point) {
  float handleEnd = resizeHandleInset + resizeHandleSize;
  vec2 horizontalPoint = vec2(
    clamp(point.x, resizeHandleInset, handleEnd),
    resizeHandleInset
  );
  vec2 verticalPoint = vec2(
    resizeHandleInset,
    clamp(point.y, resizeHandleInset, handleEnd)
  );
  return min(distance(point, horizontalPoint), distance(point, verticalPoint));
}

void main() {
  vec2 fittedUv = (vUv - (vec2(1.0) - fittedScale) * 0.5) / fittedScale;
  vec2 cellPoint = (viewportOrigin + fittedUv / viewportZoom) * gridSize;
  vec2 pixelSize = max(fwidth(cellPoint), vec2(0.0001));
  vec2 edgeDistance = min(
    cellPoint - selectionMin,
    selectionMin + selectionSize - cellPoint
  ) / pixelSize;
  float insideDistance = min(edgeDistance.x, edgeDistance.y);
  float outline = 1.0 - smoothstep(1.0, 2.0, abs(insideDistance));

  if (fittedUv.x < 0.0 || fittedUv.x > 1.0
    || fittedUv.y < 0.0 || fittedUv.y > 1.0) {
    discard;
  }

  if (resizeHandleVisible) {
    vec2 handlePoint = vec2(
      selectionMin.x + selectionSize.x - cellPoint.x,
      cellPoint.y - selectionMin.y
    ) / pixelSize;
    float halfStroke = resizeHandleStroke * 0.5;
    float whiteAlpha = 1.0 - smoothstep(
      halfStroke - 0.5, halfStroke + 0.5, resizeHandleDistance(handlePoint)
    );
    // Local coordinates point inward, so this shifts the black L down and right.
    float shadowAlpha = 1.0 - smoothstep(
      halfStroke - 0.5, halfStroke + 0.5,
      resizeHandleDistance(handlePoint + vec2(resizeHandleStroke))
    );
    float handleAlpha = whiteAlpha + shadowAlpha * (1.0 - whiteAlpha);

    if (handleAlpha > 0.0) {
      float handleColor = whiteAlpha / handleAlpha;
      gl_FragColor = vec4(vec3(handleColor), handleAlpha);
      return;
    }
  }

  if (outline <= 0.0) {
    discard;
  }

  // A light inner edge and dark outer edge stay visible on any composition.
  float color = step(0.0, insideDistance);
  gl_FragColor = vec4(vec3(color), outline);
}
`;
