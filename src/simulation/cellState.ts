export const CELL_STATE_DEAD_BYTE = 0;
export const CELL_STATE_DECAYING_BYTE = 1;
export const CELL_STATE_ALIVE_BYTE = 255;

export function isAliveCellStateByte(state: number) {
  return state >= 128;
}

export const cellStateShader = /* glsl */ `
const float CELL_STATE_DEAD = 0.0;
const float CELL_STATE_DECAYING = 1.0 / 255.0;
const float CELL_STATE_ALIVE = 1.0;

float isAliveCellState(float state) {
  return step(0.5, state);
}

float isDecayingCellState(float state) {
  float hasState = step(0.5 / 255.0, state);

  return hasState * (1.0 - isAliveCellState(state));
}

float isRuleDeadCellState(float state) {
  return 1.0 - isAliveCellState(state);
}
`;
