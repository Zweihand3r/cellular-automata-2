export const seedPreviewFragmentShader = /* glsl */ `
uniform sampler2D sourceTexture;
uniform sampler2D seedTexture;
uniform vec2 viewportOrigin;
uniform float viewportZoom;
uniform vec2 fittedScale;
uniform vec3 backgroundColor;
uniform vec3 lineageColors[8];
uniform float baseDim;
uniform bool showAgeStamp;
varying vec2 vUv;

const float PHASE_BYTE_BASE = 256.0;
const float PHASE_SCALE = 65535.0;
const float BYTE_SCALE = 255.0;
const float MAX_LINEAGE_ID = 7.0;

float unpackPhase(vec2 packedPhase) {
  vec2 bytes = floor(packedPhase * BYTE_SCALE + 0.5);
  return (bytes.x * PHASE_BYTE_BASE + bytes.y) / PHASE_SCALE;
}

float lineageIdFor(float lineage) {
  float lineageId = floor(lineage * BYTE_SCALE + 0.5);
  float isValid = step(0.0, lineageId) * step(lineageId, MAX_LINEAGE_ID);

  return isValid > 0.5 ? lineageId : 0.0;
}

vec3 colorForLineage(float lineage) {
  float lineageId = lineageIdFor(lineage);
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

void main() {
  vec2 offset = (vec2(1.0) - fittedScale) * 0.5;
  vec2 fittedUv = (vUv - offset) / fittedScale;

  if (
    fittedUv.x < 0.0 ||
    fittedUv.x > 1.0 ||
    fittedUv.y < 0.0 ||
    fittedUv.y > 1.0
  ) {
    gl_FragColor = vec4(backgroundColor, 1.0);
    return;
  }

  vec2 worldUv = viewportOrigin + fittedUv / viewportZoom;
  vec4 baseColor = texture2D(sourceTexture, worldUv);
  vec4 seedCell = texture2D(seedTexture, worldUv);
  float previewMask = step(0.5, seedCell.r);
  float agePhase = unpackPhase(seedCell.gb);
  float ageLuminance = mix(0.2, 1.0, agePhase);
  float previewLuminance = showAgeStamp ? ageLuminance : 1.0;
  vec3 previewColor = colorForLineage(seedCell.a) * previewLuminance;
  vec3 dimmedBase = baseColor.rgb * baseDim;

  gl_FragColor = vec4(mix(dimmedBase, previewColor, previewMask), 1.0);
}
`;
