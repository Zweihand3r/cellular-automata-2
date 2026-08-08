import { cellStateShader } from '../cellState';

export const stateCountMutationFragmentShader = /* glsl */ `
uniform sampler2D stateTexture;
uniform float stateCount;
varying vec2 vUv;

${cellStateShader}

void main() {
  vec4 cell = texture2D(stateTexture, vUv);
  float cellState = unpackCellStateByte(cell.r);
  float maximumRefractoryState = max(floor(stateCount + 0.5) - 2.0, 0.0);
  float refractory =
    isRuleDeadCellStateByte(cellState) *
    (1.0 - isEmptyCellStateByte(cellState));
  float nextCellState = mix(
    cellState,
    min(cellState, maximumRefractoryState),
    refractory
  );

  gl_FragColor = vec4(
    nextCellState / CELL_STATE_BYTE_SCALE,
    cell.gba
  );
}
`;
