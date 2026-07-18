import { cellStateShader } from '../cellState';

export const brushFragmentShader = /* glsl */ `
uniform sampler2D stateTexture;
uniform sampler2D brushMaskTexture;
uniform vec2 gridSize;
uniform vec2 brushCenter;
uniform vec2 brushMaskSize;
uniform float brushSize;
uniform float agePhase;
uniform float lineageId;
uniform float brushMode;
uniform float brushShape;
uniform float brushUseMask;
varying vec2 vUv;

${cellStateShader}

const float PHASE_SCALE = 65535.0;
const float BYTE_SCALE = 255.0;
const float MAX_LINEAGE_ID = 7.0;

vec2 packPhase(float phase) {
  float encoded = floor(clamp(phase, 0.0, 1.0) * PHASE_SCALE + 0.5);
  float high = floor(encoded / 256.0);
  float low = encoded - high * 256.0;

  return vec2(high, low) / BYTE_SCALE;
}

float squareMask(vec2 cell, vec2 brushMin, vec2 brushMax) {
  return
    step(brushMin.x, cell.x) *
    step(cell.x, brushMax.x) *
    step(brushMin.y, cell.y) *
    step(cell.y, brushMax.y);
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

float brushMask(vec2 cell, vec2 brushMin, vec2 brushMax, float safeSize) {
  vec2 shapeCenter = (brushMin + brushMax) * 0.5;

  if (brushShape < 0.5) {
    return squareMask(cell, brushMin, brushMax);
  }

  if (brushShape < 1.5) {
    return diamondMask(cell, shapeCenter, safeSize);
  }

  return circleMask(cell, shapeCenter, safeSize);
}

float customMask(vec2 cell, vec2 brushMin) {
  vec2 local = cell - brushMin;
  float insideMask =
    step(0.0, local.x) *
    step(local.x, brushMaskSize.x - 1.0) *
    step(0.0, local.y) *
    step(local.y, brushMaskSize.y - 1.0);

  if (insideMask < 0.5) {
    return 0.0;
  }

  vec2 maskUv = (local + 0.5) / brushMaskSize;

  return texture2D(brushMaskTexture, maskUv).r;
}

void main() {
  vec4 previousCell = texture2D(stateTexture, vUv);
  vec2 cell = floor(vUv * gridSize);
  float safeSize = max(1.0, floor(brushSize));
  vec2 brushMin = brushCenter - floor((safeSize - 1.0) * 0.5);
  vec2 brushMax = brushMin + safeSize - 1.0;
  float mask = brushUseMask > 0.5
    ? customMask(cell, brushMin)
    : brushMask(cell, brushMin, brushMax, safeSize);

  if (mask > 0.5) {
    if (brushMode < 0.5) {
      gl_FragColor = vec4(CELL_STATE_DEAD, 0.0, 0.0, 0.0);
      return;
    }

    float safeLineageId = clamp(floor(lineageId + 0.5), 0.0, MAX_LINEAGE_ID);

    gl_FragColor = vec4(
      CELL_STATE_ALIVE,
      packPhase(agePhase),
      safeLineageId / BYTE_SCALE
    );
    return;
  }

  gl_FragColor = previousCell;
}
`;
