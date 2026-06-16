export const displayFragmentShader = /* glsl */ `
uniform sampler2D stateTexture;
uniform int visualMode;
uniform vec3 backgroundColor;
uniform vec3 decayAliveColor;
uniform vec3 monoColor;
uniform vec3 ageColors[8];
uniform float agePositions[8];
uniform int ageStopCount;
uniform vec3 decayColors[8];
uniform float decayPositions[8];
uniform int decayStopCount;
varying vec2 vUv;

const float PHASE_SCALE = 65535.0;
const float BYTE_SCALE = 255.0;

float unpackPhase(vec2 packed) {
  vec2 bytes = floor(packed * BYTE_SCALE + 0.5);

  return (bytes.x * 256.0 + bytes.y) / PHASE_SCALE;
}

float transitionWeight(float fromPosition, float toPosition, float age) {
  if (toPosition <= fromPosition) {
    return step(toPosition, age);
  }

  return smoothstep(fromPosition, toPosition, age);
}

vec3 colorForAge(float age) {
  vec3 color = ageColors[0];

  if (ageStopCount > 1) {
    color = mix(color, ageColors[1], transitionWeight(agePositions[0], agePositions[1], age));
  }
  if (ageStopCount > 2) {
    color = mix(color, ageColors[2], transitionWeight(agePositions[1], agePositions[2], age));
  }
  if (ageStopCount > 3) {
    color = mix(color, ageColors[3], transitionWeight(agePositions[2], agePositions[3], age));
  }
  if (ageStopCount > 4) {
    color = mix(color, ageColors[4], transitionWeight(agePositions[3], agePositions[4], age));
  }
  if (ageStopCount > 5) {
    color = mix(color, ageColors[5], transitionWeight(agePositions[4], agePositions[5], age));
  }
  if (ageStopCount > 6) {
    color = mix(color, ageColors[6], transitionWeight(agePositions[5], agePositions[6], age));
  }
  if (ageStopCount > 7) {
    color = mix(color, ageColors[7], transitionWeight(agePositions[6], agePositions[7], age));
  }

  return color;
}

vec3 colorForDecay(float decay) {
  vec3 color = decayColors[0];

  if (decayStopCount > 1) {
    color = mix(color, decayColors[1], transitionWeight(decayPositions[0], decayPositions[1], decay));
  }
  if (decayStopCount > 2) {
    color = mix(color, decayColors[2], transitionWeight(decayPositions[1], decayPositions[2], decay));
  }
  if (decayStopCount > 3) {
    color = mix(color, decayColors[3], transitionWeight(decayPositions[2], decayPositions[3], decay));
  }
  if (decayStopCount > 4) {
    color = mix(color, decayColors[4], transitionWeight(decayPositions[3], decayPositions[4], decay));
  }
  if (decayStopCount > 5) {
    color = mix(color, decayColors[5], transitionWeight(decayPositions[4], decayPositions[5], decay));
  }
  if (decayStopCount > 6) {
    color = mix(color, decayColors[6], transitionWeight(decayPositions[5], decayPositions[6], decay));
  }
  if (decayStopCount > 7) {
    color = mix(color, decayColors[7], transitionWeight(decayPositions[6], decayPositions[7], decay));
  }

  return color;
}

void main() {
  vec4 cell = texture2D(stateTexture, vUv);
  float alive = cell.r;
  float phase = unpackPhase(cell.gb);
  vec3 liveColor = visualMode == 1 ? colorForAge(phase) : visualMode == 2 ? decayAliveColor : monoColor;
  vec3 deadColor = visualMode == 2 && phase > 0.0 ? colorForDecay(phase) : backgroundColor;
  vec3 glowColor = liveColor * 0.18;
  vec3 color = mix(deadColor, liveColor, alive);
  color += alive * glowColor;

  gl_FragColor = vec4(color, 1.0);
}
`;
