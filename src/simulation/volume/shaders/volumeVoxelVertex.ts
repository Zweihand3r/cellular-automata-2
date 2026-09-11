import { cellPhaseShader } from '../../cellPhase';
import { CELL_STATE_ALIVE_BYTE } from '../../cellState';
import { volumeVisualSourceShader } from './volumeVisualSourceShader';

export function createVolumeVoxelVertexShader(
  lineageColorsEnabled: boolean,
) {
  const lineageOutput = lineageColorsEnabled
    ? 'flat out float vLineage;'
    : '';
  const lineageAssignment = lineageColorsEnabled
    ? '  vLineage = state.a;'
    : '';

  return /* glsl */ `
precision highp float;
precision highp int;

in vec3 position;
in vec3 normal;

uniform sampler2D stateTexture;
uniform ivec3 volumeSize;
uniform ivec2 atlasTiles;
uniform float cellScale;
uniform float voxelAgeSizingMode;
uniform float voxelFill;
uniform float voxelMinFill;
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
uniform mat3 normalMatrix;

flat out float vPhase;
flat out float vRefractoryProgress;
flat out int vVisualSource;
${lineageOutput}
out vec3 vNormal;
out vec3 vLightDirection;

const float BYTE_SCALE = 255.0;
const int ALIVE_STATE = ${CELL_STATE_ALIVE_BYTE};

${cellPhaseShader}
${volumeVisualSourceShader}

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

float smoothUnit(float value) {
  float normalizedValue = clamp(value, 0.0, 1.0);

  return normalizedValue * normalizedValue * (
    3.0 - 2.0 * normalizedValue
  );
}

float ageSizeFactor(float age) {
  if (voxelAgeSizingMode < 0.5) {
    return 1.0;
  }

  if (voxelAgeSizingMode < 1.5) {
    return smoothUnit(age);
  }

  if (voxelAgeSizingMode < 2.5) {
    return 1.0 - smoothUnit(age);
  }

  float pulse = 1.0 - abs(2.0 * clamp(age, 0.0, 1.0) - 1.0);

  return smoothUnit(pulse);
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
  float ageVoxelFill = mix(
    voxelMinFill,
    voxelFill,
    ageSizeFactor(phase)
  );
  float instanceVoxelFill = mix(
    voxelFill,
    ageVoxelFill,
    alive
  );
  // Span the full gradient from the first refractory state to state 1.
  // C3 has one refractory state, so it samples the terminal color.
  float refractoryProgress = maximumRefractoryState <= 1
    ? 1.0
    : float(maximumRefractoryState - stateByte) /
      float(maximumRefractoryState - 1);
  vec3 centeredCell =
    vec3(cell) + vec3(0.5) - vec3(volumeSize) * 0.5;
  vec3 voxelPosition =
    centeredCell * cellScale +
    position * cellScale * instanceVoxelFill;

  vPhase = phase;
  vRefractoryProgress = clamp(refractoryProgress, 0.0, 1.0);
  vVisualSource = visualSource;
${lineageAssignment}
  vNormal = normalize(normalMatrix * normal);
  vLightDirection = normalize(mat3(viewMatrix) * lightDirection);

  gl_Position = visible > 0.5
    ? projectionMatrix * modelViewMatrix * vec4(voxelPosition, 1.0)
    : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
}
