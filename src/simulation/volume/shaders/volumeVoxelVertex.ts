import { cameraFacingBoxShader } from '../../cameraFacingBox';
import { cellPhaseShader } from '../../cellPhase';
import { CELL_STATE_ALIVE_BYTE } from '../../cellState';
import { cellSizingFactorShader } from '../../shaders/cellSizing';
import { sceneShadowVertexUniformsShader } from '../../shaders/sceneShadow';
import { volumeVisualSourceShader } from './volumeVisualSourceShader';

/**
 * Draws camera-facing box geometry (see cameraFacingBox.ts): three faces per
 * voxel. Shadows off compiles no shadow uniforms, outputs or math, matching
 * the unshadowed shader.
 */
export function createVolumeVoxelVertexShader(
  lineageColorsEnabled: boolean,
  cellSizingEnabled: boolean,
  shadows = false,
) {
  const shadowUniforms = shadows
    ? `
uniform mat4 modelMatrix;${sceneShadowVertexUniformsShader.trimEnd()}`
    : '';
  const shadowOutput = shadows ? `
out vec4 vShadowCoord;` : '';
  const shadowAssignment = shadows
    ? `
  // Offset along the world normal so lit faces do not shadow themselves.
  vShadowCoord = sceneShadowMatrix * vec4(
    (modelMatrix * vec4(voxelPosition, 1.0)).xyz
      + normalize(mat3(modelMatrix) * boxNormal) * sceneShadowNormalBias,
    1.0
  );`
    : '';
  const lineageOutput = lineageColorsEnabled
    ? 'flat out float vLineage;'
    : '';
  const lineageAssignment = lineageColorsEnabled
    ? '  vLineage = state.a;'
    : '';
  const cellSizingUniforms = cellSizingEnabled
    ? `uniform float livingCellSizingMode;
uniform vec2 livingCellSizingRange;
uniform float refractoryCellSizingMode;
uniform vec2 refractoryCellSizingRange;
uniform float trailCellSizingMode;
uniform vec2 trailCellSizingRange;`
    : '';
  const cellSizingFunctions = cellSizingEnabled
    ? cellSizingFactorShader
    : '';
  const resolveVoxelFill = cellSizingEnabled
    ? `  float instanceVoxelFill = 1.0;

  if (
    visualSource == VOLUME_VISUAL_SOURCE_AGE ||
    visualSource == VOLUME_VISUAL_SOURCE_MONO
  ) {
    instanceVoxelFill = cellSizingValueFor(
      livingCellSizingMode,
      livingCellSizingRange,
      phase
    );
  } else if (visualSource == VOLUME_VISUAL_SOURCE_REFRACTORY) {
    instanceVoxelFill = cellSizingValueFor(
      refractoryCellSizingMode,
      refractoryCellSizingRange,
      refractoryProgress
    );
  } else if (visualSource == VOLUME_VISUAL_SOURCE_TRAILS) {
    instanceVoxelFill = cellSizingValueFor(
      trailCellSizingMode,
      trailCellSizingRange,
      phase
    );
  }`
    : '  float instanceVoxelFill = 1.0;';

  return /* glsl */ `
precision highp float;
precision highp int;

in vec3 position;
in vec3 normal;

uniform sampler2D stateTexture;
uniform ivec3 volumeSize;
uniform ivec2 atlasTiles;
uniform float cellScale;
${cellSizingUniforms}
uniform int stateCount;
uniform bool ageLayerEnabled;
uniform bool monoColorEnabled;
uniform bool refractoryLayerEnabled;
uniform bool trailsLayerEnabled;
uniform bool trailAfterRefractory;
uniform bool seedPreviewActive;
uniform int seedInspectionAxis;
uniform int seedInspectionMode;
uniform float seedInspectionPosition;
uniform ivec3 traversalOrigin;
uniform ivec3 traversalStep;
uniform vec3 lightDirection;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform mat4 viewMatrix;
uniform mat3 normalMatrix;${shadowUniforms}

flat out float vPhase;
flat out float vRefractoryProgress;
flat out int vVisualSource;
${lineageOutput}
out vec3 vNormal;
out vec3 vLightDirection;${shadowOutput}

const float BYTE_SCALE = 255.0;
const int ALIVE_STATE = ${CELL_STATE_ALIVE_BYTE};

${cellPhaseShader}
${volumeVisualSourceShader}
${cellSizingFunctions}
${cameraFacingBoxShader}

ivec3 cellForInstance(int instanceId) {
  int sliceArea = volumeSize.x * volumeSize.y;
  int z = instanceId / sliceArea;
  int sliceIndex = instanceId - z * sliceArea;
  int y = sliceIndex / volumeSize.x;
  int x = sliceIndex - y * volumeSize.x;

  return ivec3(x, y, z);
}

ivec2 atlasTexelFor(ivec3 cell) {
  ivec2 tile = ivec2(
    cell.z % atlasTiles.x,
    cell.z / atlasTiles.x
  );

  return tile * volumeSize.xy + cell.xy;
}

float inspectionVisibility(ivec3 cell) {
  if (seedInspectionMode == 0) {
    return 1.0;
  }

  int coordinate = seedInspectionAxis == 0
    ? cell.x
    : seedInspectionAxis == 1
      ? cell.y
      : cell.z;
  int axisSize = seedInspectionAxis == 0
    ? volumeSize.x
    : seedInspectionAxis == 1
      ? volumeSize.y
      : volumeSize.z;
  int inspectionCell = int(round(
    clamp(seedInspectionPosition, 0.0, 1.0) *
    float(max(0, axisSize - 1))
  ));

  if (seedInspectionMode == 1) {
    return coordinate <= inspectionCell ? 1.0 : 0.0;
  }

  return coordinate == inspectionCell ? 1.0 : 0.0;
}

void main() {
  ivec3 traversalCell = cellForInstance(gl_InstanceID);
  ivec3 cell = traversalOrigin + traversalCell * traversalStep;
  vec4 state = texelFetch(stateTexture, atlasTexelFor(cell), 0);
  int stateByte = int(floor(state.r * BYTE_SCALE + 0.5));
  float alive = 1.0 - step(
    0.5,
    abs(float(stateByte - ALIVE_STATE))
  );
  int maximumRefractoryState = max(stateCount - 2, 0);
  float refractory = (
    stateByte > 0 &&
    stateByte < ALIVE_STATE &&
    stateByte <= maximumRefractoryState
  ) ? 1.0 : 0.0;
  float phaseCode = unpackCellPhaseCode(state.gb);
  float trailTag = isTrailCellPhase(phaseCode);
  float phase = unpackCellPhase(phaseCode);
  float ruleDead = 1.0 - alive;
  float ruleDeadTrail = ruleDead * trailTag;
  float trailOnsetVisible =
    stateByte == 0 || !trailAfterRefractory ? 1.0 : 0.0;
  float trailVisible =
    ruleDeadTrail *
    trailOnsetVisible *
    (trailsLayerEnabled ? 1.0 : 0.0);
  int visualSource = VOLUME_VISUAL_SOURCE_HIDDEN;

  if (seedPreviewActive) {
    if (alive > 0.5) {
      visualSource = VOLUME_VISUAL_SOURCE_PREVIEW;
    }
  } else if (alive > 0.5) {
    if (ageLayerEnabled) {
      visualSource = VOLUME_VISUAL_SOURCE_AGE;
    } else if (monoColorEnabled) {
      visualSource = VOLUME_VISUAL_SOURCE_MONO;
    }
  } else if (refractory > 0.5 && refractoryLayerEnabled) {
    visualSource = VOLUME_VISUAL_SOURCE_REFRACTORY;
  } else if (trailVisible > 0.5) {
    visualSource = VOLUME_VISUAL_SOURCE_TRAILS;
  }

  float visible = (
    visualSource == VOLUME_VISUAL_SOURCE_HIDDEN ? 0.0 : 1.0
  ) * inspectionVisibility(cell);

  // Most coordinates hold no visible cell: clip them before any further work.
  if (visible < 0.5) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }

  // Span the full gradient from the first refractory state to state 1.
  // C3 has one refractory state, so it samples the terminal color.
  float refractoryProgress = maximumRefractoryState <= 1
    ? 1.0
    : float(maximumRefractoryState - stateByte) /
      float(maximumRefractoryState - 1);
${resolveVoxelFill}
  vec3 voxelCenter =
    (vec3(cell) + vec3(0.5) - vec3(volumeSize) * 0.5) * cellScale;
  vec3 boxPosition = position;
  vec3 boxNormal = normal;
  orientCameraFacingBoxFace(boxPosition, boxNormal, cameraFacingBoxSides(voxelCenter));
  vec3 voxelPosition =
    voxelCenter +
    boxPosition * cellScale * instanceVoxelFill;

  vPhase = phase;
  vRefractoryProgress = clamp(refractoryProgress, 0.0, 1.0);
  vVisualSource = visualSource;
${lineageAssignment}
  vNormal = normalize(normalMatrix * boxNormal);
  vLightDirection = normalize(mat3(viewMatrix) * lightDirection);${shadowAssignment}

  gl_Position = projectionMatrix * modelViewMatrix * vec4(voxelPosition, 1.0);
}
`;
}
