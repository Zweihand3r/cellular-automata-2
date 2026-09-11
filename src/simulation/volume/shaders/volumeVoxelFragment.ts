import { createLineageColorShader } from '../../shaders/lineageColor';
import { gradientColorShader } from '../../shaders/gradientColor';
import { volumeVisualSourceShader } from './volumeVisualSourceShader';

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
  if (vVisualSource == VOLUME_VISUAL_SOURCE_PREVIEW) {
    baseColor = lineageColor * previewLuminance;
  } else {
    vec3 tonalLineageColor =
      lineageColor * luminanceFor(baseColor);
    bool usesTonalLineageColor =
      vVisualSource == VOLUME_VISUAL_SOURCE_AGE ||
      vVisualSource == VOLUME_VISUAL_SOURCE_REFRACTORY ||
      vVisualSource == VOLUME_VISUAL_SOURCE_TRAILS;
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

flat in float vPhase;
flat in float vRefractoryProgress;
flat in int vVisualSource;
${lineageInput}
in vec3 vNormal;
in vec3 vLightDirection;

uniform vec3 monoColor;
uniform bool seedPreviewShowsAgeStamp;
uniform vec3 ageColors[12];
uniform float agePositions[12];
uniform int ageStopCount;
uniform vec3 refractoryColors[12];
uniform float refractoryPositions[12];
uniform int refractoryStopCount;
uniform vec3 trailColors[12];
uniform float trailPositions[12];
uniform int trailStopCount;
${lineageColorsEnabled ? 'uniform float lineageMixAmount;' : ''}

out vec4 outputColor;

${lineageColorsEnabled ? 'const float BYTE_SCALE = 255.0;' : ''}

${lineageShader}
${volumeVisualSourceShader}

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
  float diffuse = max(
    dot(normalize(vNormal), normalize(vLightDirection)),
    0.0
  );
  float illumination = 0.28 + diffuse * 0.72;
  float previewLuminance = seedPreviewShowsAgeStamp
    ? mix(0.2, 1.0, vPhase)
    : 1.0;
  vec3 baseColor = monoColor;

  if (vVisualSource == VOLUME_VISUAL_SOURCE_PREVIEW) {
    baseColor = vec3(previewLuminance);
  } else if (vVisualSource == VOLUME_VISUAL_SOURCE_AGE) {
    baseColor = colorForGradient(
      vPhase,
      ageColors,
      agePositions,
      ageStopCount
    );
  } else if (
    vVisualSource == VOLUME_VISUAL_SOURCE_REFRACTORY
  ) {
    baseColor = colorForGradient(
      vRefractoryProgress,
      refractoryColors,
      refractoryPositions,
      refractoryStopCount
    );
  } else if (vVisualSource == VOLUME_VISUAL_SOURCE_TRAILS) {
    baseColor = colorForGradient(
      vPhase,
      trailColors,
      trailPositions,
      trailStopCount
    );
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
