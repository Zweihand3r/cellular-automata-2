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

const float PHASE_SCALE = 65535.0;
const float BYTE_SCALE = 255.0;

float unpackPhase(vec2 packed) {
  vec2 bytes = floor(packed * BYTE_SCALE + 0.5);

  return (bytes.x * 256.0 + bytes.y) / PHASE_SCALE;
}

vec2 packPhase(float phase) {
  float encoded = floor(clamp(phase, 0.0, 1.0) * PHASE_SCALE + 0.5);
  float high = floor(encoded / 256.0);
  float low = encoded - high * 256.0;

  return vec2(high, low) / BYTE_SCALE;
}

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
  float previousPhase = unpackPhase(previousCell.gb);
  float survives = alive * enabledFor(neighbors, survivalMask);
  float born = (1.0 - alive) * enabledFor(neighbors, birthMask);
  float nextState = max(survives, born);
  float aged = survives * (previousPhase + ageStep) + born * ageStep;
  float nextAge = ageLoop ? fract(aged) : min(aged, 1.0);
  float justDied = alive * (1.0 - nextState);
  float alreadyDecaying = (1.0 - alive) * step(0.0001, previousPhase);
  float decayed = justDied * decayStep + alreadyDecaying * (previousPhase + decayStep);
  float nextDecay = decayLoop ? fract(decayed) : min(decayed, 1.0);
  float nextPhase = nextState * nextAge + (1.0 - nextState) * nextDecay;
  vec2 packedPhase = packPhase(nextPhase);

  gl_FragColor = vec4(nextState, packedPhase, 1.0);
}
`;
