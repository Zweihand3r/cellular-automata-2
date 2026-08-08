export const CELL_STATE_DEAD_BYTE = 0;
export const CELL_STATE_ALIVE_BYTE = 255;

export function isAliveCellStateByte(state: number) {
  return state === CELL_STATE_ALIVE_BYTE;
}

export const cellStateShader = /* glsl */ `
const float CELL_STATE_DEAD = 0.0;
const float CELL_STATE_ALIVE = 1.0;
const float CELL_STATE_BYTE_SCALE = 255.0;

float isAliveCellState(float state) {
  float stateByte = floor(state * CELL_STATE_BYTE_SCALE + 0.5);

  return 1.0 - step(0.5, abs(stateByte - 255.0));
}

float isRuleDeadCellState(float state) {
  return 1.0 - isAliveCellState(state);
}
`;
