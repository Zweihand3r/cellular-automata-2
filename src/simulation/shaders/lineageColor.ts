import {
  HUE_SATURATION_HUE_BAND_COUNT,
  HUE_SATURATION_MAX_LINEAGE_BYTE,
  HUE_SATURATION_SATURATION_LEVEL_COUNT,
  type LineageEncoding,
} from '../lineageEncoding';

export function createLineageColorShader(
  lineageEncoding: LineageEncoding,
) {
  return lineageEncoding === 'hue-saturation'
    ? createHueSaturationLineageColorShader()
    : createIndexedLineageColorShader();
}

function createIndexedLineageColorShader() {
  return /* glsl */ `
uniform vec3 lineageColors[8];

const float MAX_INDEXED_LINEAGE_ID = 7.0;

float lineageByteFor(float lineage) {
  return floor(clamp(lineage, 0.0, 1.0) * BYTE_SCALE + 0.5);
}

float indexedLineageIdFor(float lineage) {
  float lineageId = lineageByteFor(lineage);
  float isValid =
    step(0.0, lineageId) *
    step(lineageId, MAX_INDEXED_LINEAGE_ID);

  return isValid > 0.5 ? lineageId : 0.0;
}

vec3 colorForLineage(float lineage) {
  float lineageId = indexedLineageIdFor(lineage);
  vec3 color = lineageColors[0];

  if (abs(lineageId - 1.0) < 0.5) {
    color = lineageColors[1];
  }
  if (abs(lineageId - 2.0) < 0.5) {
    color = lineageColors[2];
  }
  if (abs(lineageId - 3.0) < 0.5) {
    color = lineageColors[3];
  }
  if (abs(lineageId - 4.0) < 0.5) {
    color = lineageColors[4];
  }
  if (abs(lineageId - 5.0) < 0.5) {
    color = lineageColors[5];
  }
  if (abs(lineageId - 6.0) < 0.5) {
    color = lineageColors[6];
  }
  if (abs(lineageId - 7.0) < 0.5) {
    color = lineageColors[7];
  }

  return color;
}
`;
}

function createHueSaturationLineageColorShader() {
  return /* glsl */ `
float lineageByteFor(float lineage) {
  return floor(clamp(lineage, 0.0, 1.0) * BYTE_SCALE + 0.5);
}

vec3 colorForLineage(float lineage) {
  float lineageByte = lineageByteFor(lineage);
  float hasColor =
    step(0.5, lineageByte) *
    step(
      lineageByte,
      ${HUE_SATURATION_MAX_LINEAGE_BYTE}.0
    );
  float colorIndex = clamp(
    lineageByte - 1.0,
    0.0,
    ${HUE_SATURATION_MAX_LINEAGE_BYTE - 1}.0
  );
  float hueBand = mod(
    colorIndex,
    ${HUE_SATURATION_HUE_BAND_COUNT}.0
  );
  float saturationBand = floor(
    colorIndex / ${HUE_SATURATION_HUE_BAND_COUNT}.0
  );
  float hue = hueBand / ${HUE_SATURATION_HUE_BAND_COUNT}.0;
  float saturation =
    (saturationBand + 1.0) /
    ${HUE_SATURATION_SATURATION_LEVEL_COUNT}.0;
  vec3 hueColor = clamp(
    abs(
      fract(hue + vec3(0.0, 2.0 / 3.0, 1.0 / 3.0)) *
      6.0 -
      3.0
    ) -
    1.0,
    0.0,
    1.0
  );

  return mix(
    vec3(1.0),
    hueColor,
    saturation * hasColor
  );
}
`;
}
