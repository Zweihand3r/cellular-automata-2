import type { LineageEncoding } from '../lineageEncoding';
import { cellPhaseShader } from '../cellPhase';
import { createLineageColorShader } from './lineageColor';
import { cellFillMaskShader } from './cellSizing';

const seedPreviewFragmentShaderCache = new Map<
  LineageEncoding,
  string
>();

export function getSeedPreviewFragmentShader(
  lineageEncoding: LineageEncoding,
) {
  const cachedShader = seedPreviewFragmentShaderCache.get(lineageEncoding);

  if (cachedShader) {
    return cachedShader;
  }

  const shader = createSeedPreviewFragmentShader(lineageEncoding);
  seedPreviewFragmentShaderCache.set(lineageEncoding, shader);

  return shader;
}

function createSeedPreviewFragmentShader(
  lineageEncoding: LineageEncoding,
) {
  return /* glsl */ `
uniform sampler2D sourceTexture;
uniform sampler2D seedTexture;
uniform vec2 viewportOrigin;
uniform float viewportZoom;
uniform vec2 fittedScale;
uniform vec2 gridSize;
uniform vec3 backgroundColor;
uniform vec3 cellBackgroundColor;
uniform float cellShape;
uniform float baseDim;
uniform bool showAgeStamp;
uniform bool showRefractoryStates;
uniform float stateCount;
varying vec2 vUv;

const float BYTE_SCALE = 255.0;

${createLineageColorShader(lineageEncoding)}
${cellPhaseShader}
${cellFillMaskShader}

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
  vec4 sourceColor = texture2D(sourceTexture, worldUv);
  vec4 baseColor = vec4(
    applyCellFillMask(
      sourceColor,
      worldUv,
      gridSize,
      cellBackgroundColor,
      cellShape
    ),
    1.0
  );
  vec4 seedCell = texture2D(seedTexture, worldUv);
  float stateByte = floor(seedCell.r * BYTE_SCALE + 0.5);
  float aliveMask = step(BYTE_SCALE - 0.5, stateByte);
  float occupiedMask = step(0.5, stateByte);
  float refractoryMask = occupiedMask * (1.0 - aliveMask);
  float previewMask = showRefractoryStates
    ? occupiedMask
    : aliveMask;
  float agePhase = unpackCellPhase(unpackCellPhaseCode(seedCell.gb));
  float ageLuminance = mix(0.2, 1.0, agePhase);
  float previewLuminance =
    showAgeStamp ? ageLuminance : 1.0;
  vec3 agePreviewColor =
    colorForLineage(seedCell.a) * previewLuminance;
  float refractoryCount = max(1.0, stateCount - 2.0);
  float refractoryPhase = refractoryCount > 1.0
    ? clamp((stateByte - 1.0) / (refractoryCount - 1.0), 0.0, 1.0)
    : 0.5;
  vec3 refractoryColor = vec3(mix(0.22, 0.78, refractoryPhase));
  vec3 statePreviewColor = mix(
    vec3(1.0),
    refractoryColor,
    refractoryMask
  );
  vec3 previewColor = showRefractoryStates
    ? statePreviewColor
    : agePreviewColor;
  vec3 dimmedBase = baseColor.rgb * baseDim;
  float previewCellMask = cellFillMaskFor(
    1.0,
    worldUv,
    gridSize,
    cellShape
  );

  gl_FragColor = vec4(
    mix(dimmedBase, previewColor, previewMask * previewCellMask),
    1.0
  );
}
`;
}
