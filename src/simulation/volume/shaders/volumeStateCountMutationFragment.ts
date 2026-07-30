import { CELL_STATE_ALIVE_BYTE } from '../../cellState';

export const volumeStateCountMutationFragmentShader = /* glsl */ `
precision highp float;
precision highp int;

uniform sampler2D stateTexture;
uniform int stateCount;

in vec2 vUv;

out vec4 outputColor;

const float BYTE_SCALE = 255.0;
const int ALIVE_STATE = ${CELL_STATE_ALIVE_BYTE};

void main() {
  vec4 cell = texture(stateTexture, vUv);
  int cellState = int(floor(cell.r * BYTE_SCALE + 0.5));

  if (cellState == 0 || cellState == ALIVE_STATE) {
    outputColor = cell;
    return;
  }

  int refractoryState = min(cellState, max(stateCount - 2, 0));

  if (refractoryState == 0) {
    outputColor = vec4(0.0);
    return;
  }

  outputColor = vec4(
    float(refractoryState) / BYTE_SCALE,
    0.0,
    0.0,
    cell.a
  );
}
`;
