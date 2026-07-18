import { cellStateShader } from '../cellState';

export const canvasTransformFragmentShader = /* glsl */ `
uniform sampler2D stateTexture;
uniform float agePhase;
uniform float lineageId;
uniform float transformType;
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

void main() {
  if (transformType > 0.5 && transformType < 1.5) {
    gl_FragColor = texture2D(stateTexture, vec2(1.0 - vUv.x, vUv.y));
    return;
  }

  if (transformType > 1.5) {
    gl_FragColor = texture2D(stateTexture, vec2(vUv.x, 1.0 - vUv.y));
    return;
  }

  vec4 cell = texture2D(stateTexture, vUv);
  float alive = isAliveCellState(cell.r);

  if (alive > 0.5) {
    gl_FragColor = vec4(CELL_STATE_DEAD);
    return;
  }

  float safeLineageId = clamp(floor(lineageId + 0.5), 0.0, MAX_LINEAGE_ID);

  gl_FragColor = vec4(
    CELL_STATE_ALIVE,
    packPhase(agePhase),
    safeLineageId / BYTE_SCALE
  );
}
`;
