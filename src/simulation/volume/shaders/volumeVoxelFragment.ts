export const volumeVoxelFragmentShader = /* glsl */ `
precision highp float;

flat in float vAlive;
flat in float vAge;
in vec3 vNormal;
in vec3 vLightDirection;

uniform vec3 liveColor;
uniform int colorMode;

out vec4 outputColor;

vec3 linearToSrgb(vec3 color) {
  vec3 lower = color * 12.92;
  vec3 higher = 1.055 * pow(color, vec3(1.0 / 2.4)) - 0.055;

  return mix(
    lower,
    higher,
    step(vec3(0.0031308), color)
  );
}

vec3 colorForAge(float age) {
  vec3 youngColor = mix(
    vec3(0.015, 0.028, 0.055),
    liveColor,
    0.16
  );
  vec3 matureColor = mix(
    youngColor,
    liveColor,
    smoothstep(0.0, 0.72, age)
  );
  float highlight = smoothstep(0.82, 1.0, age) * 0.24;

  return mix(matureColor, vec3(1.0), highlight);
}

void main() {
  if (vAlive < 0.5) {
    discard;
  }

  float diffuse = max(
    dot(normalize(vNormal), normalize(vLightDirection)),
    0.0
  );
  float illumination = 0.28 + diffuse * 0.72;
  vec3 baseColor = colorMode == 0
    ? liveColor
    : colorForAge(vAge);
  vec3 litColor = baseColor * illumination;

  outputColor = vec4(
    linearToSrgb(clamp(litColor, 0.0, 1.0)),
    1.0
  );
}
`;
