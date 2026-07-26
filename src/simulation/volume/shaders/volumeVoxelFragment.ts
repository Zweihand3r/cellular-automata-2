import { createLineageColorShader } from '../../shaders/lineageColor';

export function createVolumeVoxelFragmentShader(
  lineageColorsEnabled: boolean,
) {
  const lineageShader = lineageColorsEnabled
    ? createLineageColorShader('indexed')
    : '';
  const lineageInput = lineageColorsEnabled
    ? 'flat in float vLineage;'
    : '';
  const lineageLuminanceFunction = lineageColorsEnabled
    ? /* glsl */ `
float luminanceFor(vec3 color) {
  return dot(color, vec3(0.2126, 0.7152, 0.0722));
}
`
    : '';
  const lineageMix = lineageColorsEnabled
    ? /* glsl */ `
  vec3 lineageColor = colorForLineage(vLineage);
  vec3 tonalLineageColor =
    lineageColor * luminanceFor(baseColor);
  vec3 mixedLineageColor = colorMode == 0
    ? lineageColor
    : tonalLineageColor;
  baseColor = mix(
    baseColor,
    mixedLineageColor,
    lineageMixAmount
  );`
    : '';

  return /* glsl */ `
precision highp float;

flat in float vAlive;
flat in float vAge;
${lineageInput}
in vec3 vNormal;
in vec3 vLightDirection;

uniform vec3 liveColor;
uniform int colorMode;
${lineageColorsEnabled ? 'uniform float lineageMixAmount;' : ''}

out vec4 outputColor;

${lineageColorsEnabled ? 'const float BYTE_SCALE = 255.0;' : ''}

${lineageShader}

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

${lineageLuminanceFunction}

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
${lineageMix}
  vec3 litColor = baseColor * illumination;

  outputColor = vec4(
    linearToSrgb(clamp(litColor, 0.0, 1.0)),
    1.0
  );
}
`;
}
