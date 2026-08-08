import { cellStateShader } from '../cellState';
import { cellPhaseShader } from '../cellPhase';

export const canvasTransformFragmentShader = /* glsl */ `
uniform sampler2D stateTexture;
uniform float agePhase;
uniform float lineageId;
uniform float transformType;
varying vec2 vUv;

${cellStateShader}
${cellPhaseShader}

const float BYTE_SCALE = 255.0;
const float MAX_LINEAGE_ID = 7.0;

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
    packAgeCellPhase(agePhase),
    safeLineageId / BYTE_SCALE
  );
}
`;
