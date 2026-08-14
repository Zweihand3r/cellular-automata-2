import { cellStateShader } from '../cellState';
import { cellPhaseShader } from '../cellPhase';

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
${cellPhaseShader}

const float BYTE_SCALE = 255.0;
const float MAX_LINEAGE_ID = 7.0;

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

float customState(vec2 cell, vec2 brushMin) {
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
  vec2 stampSize = brushUseMask > 0.5
    ? brushMaskSize
    : vec2(safeSize);
  vec2 brushMin = brushCenter - floor((stampSize - 1.0) * 0.5);
  vec2 brushMax = brushMin + stampSize - 1.0;
  float stampState = brushUseMask > 0.5
    ? customState(cell, brushMin)
    : brushMask(cell, brushMin, brushMax, safeSize);
  float mask = step(0.5, stampState * BYTE_SCALE);

  if (mask > 0.5) {
    if (brushMode < 0.5) {
      gl_FragColor = vec4(CELL_STATE_DEAD, 0.0, 0.0, 0.0);
      return;
    }

    float safeLineageId = clamp(floor(lineageId + 0.5), 0.0, MAX_LINEAGE_ID);

    if (isAliveCellState(stampState) < 0.5) {
      gl_FragColor = vec4(
        stampState,
        0.0,
        0.0,
        safeLineageId / BYTE_SCALE
      );
      return;
    }

    gl_FragColor = vec4(
      CELL_STATE_ALIVE,
      packAgeCellPhase(agePhase),
      safeLineageId / BYTE_SCALE
    );
    return;
  }

  gl_FragColor = previousCell;
}
`;
