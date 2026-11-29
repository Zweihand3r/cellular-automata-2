export const CELL_STATE_DEAD_BYTE = 0;
export const CELL_STATE_ALIVE_BYTE = 255;

export function isAliveCellStateByte(state: number) {
  return state === CELL_STATE_ALIVE_BYTE;
}

export const cellStateShader = /* glsl */ `
const float CELL_STATE_DEAD = 0.0;
const float CELL_STATE_ALIVE = 1.0;
const float CELL_STATE_BYTE_SCALE = 255.0;

float unpackCellStateByte(float state) {
  return floor(state * CELL_STATE_BYTE_SCALE + 0.5);
}

float isExactCellStateByte(float stateByte, float expectedStateByte) {
  return 1.0 - step(0.5, abs(stateByte - expectedStateByte));
}

float isAliveCellStateByte(float stateByte) {
  return isExactCellStateByte(stateByte, 255.0);
}

float isEmptyCellStateByte(float stateByte) {
  return isExactCellStateByte(stateByte, 0.0);
}

float isRuleDeadCellStateByte(float stateByte) {
  return 1.0 - isAliveCellStateByte(stateByte);
}

// Normalized byte reads sit on k / 255, so a half-byte threshold tests the
// exact byte without decoding it. Neighbour loops call these per sample.
float isAliveCellState(float state) {
  return step(254.5 / CELL_STATE_BYTE_SCALE, state);
}

float isEmptyCellState(float state) {
  return 1.0 - step(0.5 / CELL_STATE_BYTE_SCALE, state);
}

float isRuleDeadCellState(float state) {
  return 1.0 - isAliveCellState(state);
}
`;
