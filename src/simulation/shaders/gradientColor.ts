export const gradientColorShader = /* glsl */ `
float transitionWeight(
  float fromPosition,
  float toPosition,
  float value
) {
  if (toPosition <= fromPosition) {
    return step(toPosition, value);
  }

  return smoothstep(fromPosition, toPosition, value);
}

vec3 colorForGradient(
  float value,
  vec3 colors[12],
  float positions[12],
  int stopCount
) {
  vec3 color = colors[0];

  if (stopCount > 1) {
    color = mix(
      color,
      colors[1],
      transitionWeight(positions[0], positions[1], value)
    );
  }
  if (stopCount > 2) {
    color = mix(
      color,
      colors[2],
      transitionWeight(positions[1], positions[2], value)
    );
  }
  if (stopCount > 3) {
    color = mix(
      color,
      colors[3],
      transitionWeight(positions[2], positions[3], value)
    );
  }
  if (stopCount > 4) {
    color = mix(
      color,
      colors[4],
      transitionWeight(positions[3], positions[4], value)
    );
  }
  if (stopCount > 5) {
    color = mix(
      color,
      colors[5],
      transitionWeight(positions[4], positions[5], value)
    );
  }
  if (stopCount > 6) {
    color = mix(
      color,
      colors[6],
      transitionWeight(positions[5], positions[6], value)
    );
  }
  if (stopCount > 7) {
    color = mix(
      color,
      colors[7],
      transitionWeight(positions[6], positions[7], value)
    );
  }
  if (stopCount > 8) {
    color = mix(
      color,
      colors[8],
      transitionWeight(positions[7], positions[8], value)
    );
  }
  if (stopCount > 9) {
    color = mix(
      color,
      colors[9],
      transitionWeight(positions[8], positions[9], value)
    );
  }
  if (stopCount > 10) {
    color = mix(
      color,
      colors[10],
      transitionWeight(positions[9], positions[10], value)
    );
  }
  if (stopCount > 11) {
    color = mix(
      color,
      colors[11],
      transitionWeight(positions[10], positions[11], value)
    );
  }

  return color;
}
`;
