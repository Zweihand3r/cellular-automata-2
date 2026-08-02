import { createLineageColorShader } from '../../shaders/lineageColor';
import { gradientColorShader } from '../../shaders/gradientColor';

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
  if (seedPreviewActive) {
    baseColor = lineageColor * previewLuminance;
  } else {
    vec3 tonalLineageColor =
      lineageColor * luminanceFor(baseColor);
    vec3 mixedLineageColor = usesTonalLineageColor
      ? tonalLineageColor
      : lineageColor;
    baseColor = mix(
      baseColor,
      mixedLineageColor,
      lineageMixAmount
    );
  }`
    : '';

  return /* glsl */ `
precision highp float;

flat in float vVisible;
flat in float vAge;
flat in float vRefractory;
flat in float vRefractoryProgress;
${lineageInput}
in vec3 vNormal;
in vec3 vLightDirection;

uniform vec3 liveColor;
uniform vec3 refractoryAliveColor;
uniform bool seedPreviewActive;
uniform bool seedPreviewShowsAgeStamp;
uniform bool usesAgeAliveColor;
uniform bool usesRefractoryAliveColor;
uniform bool usesTonalLineageColor;
uniform vec3 ageColors[12];
uniform float agePositions[12];
uniform int ageStopCount;
uniform vec3 refractoryColors[12];
uniform float refractoryPositions[12];
uniform int refractoryStopCount;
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

${gradientColorShader}

${lineageLuminanceFunction}

void main() {
  if (vVisible < 0.5) {
    discard;
  }

  float diffuse = max(
    dot(normalize(vNormal), normalize(vLightDirection)),
    0.0
  );
  float illumination = 0.28 + diffuse * 0.72;
  float previewLuminance = seedPreviewShowsAgeStamp
    ? mix(0.2, 1.0, vAge)
    : 1.0;
  vec3 ageColor = colorForGradient(
    vAge,
    ageColors,
    agePositions,
    ageStopCount
  );
  vec3 refractoryColor = colorForGradient(
    vRefractoryProgress,
    refractoryColors,
    refractoryPositions,
    refractoryStopCount
  );
  vec3 baseColor;

  if (seedPreviewActive) {
    baseColor = vec3(previewLuminance);
  } else if (vRefractory > 0.5) {
    baseColor = refractoryColor;
  } else if (usesRefractoryAliveColor) {
    baseColor = refractoryAliveColor;
  } else if (usesAgeAliveColor) {
    baseColor = ageColor;
  } else {
    baseColor = liveColor;
  }
${lineageMix}
  vec3 litColor = baseColor * illumination;

  outputColor = vec4(
    linearToSrgb(clamp(litColor, 0.0, 1.0)),
    1.0
  );
}
`;
}
