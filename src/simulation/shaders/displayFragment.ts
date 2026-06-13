export const displayFragmentShader = /* glsl */ `
uniform sampler2D stateTexture;
uniform int visualMode;
uniform vec3 backgroundColor;
uniform vec3 monoColor;
uniform vec3 ageColors[8];
uniform float agePositions[8];
uniform int ageStopCount;
varying vec2 vUv;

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

void main() {
  vec4 cell = texture2D(stateTexture, vUv);
  float alive = cell.r;
  float age = cell.g;
  vec3 liveColor = visualMode == 0 ? monoColor : colorForAge(age);
  vec3 glowColor = liveColor * 0.18;
  vec3 color = mix(backgroundColor, liveColor, alive);
  color += alive * glowColor;

  gl_FragColor = vec4(color, 1.0);
}
`;
