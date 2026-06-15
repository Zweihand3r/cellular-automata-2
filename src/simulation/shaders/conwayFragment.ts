export const conwayFragmentShader = /* glsl */ `
uniform sampler2D stateTexture;
uniform vec2 gridSize;
uniform bool wrapGrid;
uniform float birthMask[9];
uniform float survivalMask[9];
uniform float ageStep;
uniform bool ageLoop;
uniform float decayStep;
uniform bool decayLoop;
varying vec2 vUv;

float cellAt(vec2 offset) {
  vec2 sampleUv = vUv + offset / gridSize;

  if (wrapGrid) {
    sampleUv = fract(sampleUv);
  } else if (
    sampleUv.x < 0.0 ||
    sampleUv.y < 0.0 ||
    sampleUv.x >= 1.0 ||
    sampleUv.y >= 1.0
  ) {
    return 0.0;
  }

  return step(0.5, texture2D(stateTexture, sampleUv).r);
}

float enabledFor(float neighbors, float mask[9]) {
  return
    (1.0 - step(0.5, abs(neighbors - 0.0))) * mask[0] +
    (1.0 - step(0.5, abs(neighbors - 1.0))) * mask[1] +
    (1.0 - step(0.5, abs(neighbors - 2.0))) * mask[2] +
    (1.0 - step(0.5, abs(neighbors - 3.0))) * mask[3] +
    (1.0 - step(0.5, abs(neighbors - 4.0))) * mask[4] +
    (1.0 - step(0.5, abs(neighbors - 5.0))) * mask[5] +
    (1.0 - step(0.5, abs(neighbors - 6.0))) * mask[6] +
    (1.0 - step(0.5, abs(neighbors - 7.0))) * mask[7] +
    (1.0 - step(0.5, abs(neighbors - 8.0))) * mask[8];
}

void main() {
  float neighbors =
    cellAt(vec2(-1.0, -1.0)) +
    cellAt(vec2( 0.0, -1.0)) +
    cellAt(vec2( 1.0, -1.0)) +
    cellAt(vec2(-1.0,  0.0)) +
    cellAt(vec2( 1.0,  0.0)) +
    cellAt(vec2(-1.0,  1.0)) +
    cellAt(vec2( 0.0,  1.0)) +
    cellAt(vec2( 1.0,  1.0));

  float alive = cellAt(vec2(0.0));
  vec4 previousCell = texture2D(stateTexture, vUv);
  float previousAge = previousCell.g;
  float previousDecay = previousCell.b;
  float survives = alive * enabledFor(neighbors, survivalMask);
  float born = (1.0 - alive) * enabledFor(neighbors, birthMask);
  float nextState = max(survives, born);
  float aged = previousAge + ageStep;
  float nextAge = nextState * (ageLoop ? fract(aged) : min(aged, 1.0));
  float justDied = alive * (1.0 - nextState);
  float alreadyDecaying = (1.0 - alive) * step(0.0001, previousDecay);
  float decayed = max(justDied * decayStep, alreadyDecaying * (previousDecay + decayStep));
  float nextDecay = (1.0 - nextState) * (decayLoop ? fract(decayed) : min(decayed, 1.0));

  gl_FragColor = vec4(nextState, nextAge, nextDecay, 1.0);
}
`;
