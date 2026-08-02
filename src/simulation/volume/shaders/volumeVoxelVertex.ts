import { CELL_STATE_ALIVE_BYTE } from '../../cellState';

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
uniform bool showRefractory;
uniform int seedInspectionAxis;
uniform int seedInspectionMode;
uniform float seedInspectionPosition;
uniform vec3 lightDirection;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform mat4 viewMatrix;
uniform mat3 normalMatrix;

flat out float vVisible;
flat out float vAge;
flat out float vRefractory;
flat out float vRefractoryProgress;
${lineageOutput}
out vec3 vNormal;
out vec3 vLightDirection;

const float BYTE_SCALE = 255.0;
const float PHASE_SCALE = 65535.0;
const int ALIVE_STATE = ${CELL_STATE_ALIVE_BYTE};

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

float unpackPhase(vec2 packed) {
  vec2 bytes = floor(packed * BYTE_SCALE + 0.5);

  return (bytes.x * 256.0 + bytes.y) / PHASE_SCALE;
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
  ivec3 cell = cellForInstance(gl_InstanceID);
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
  float visible = max(
    alive,
    refractory * (showRefractory ? 1.0 : 0.0)
  ) * inspectionVisibility(cell);
  float age = unpackPhase(state.gb);
  float ageVoxelFill = mix(
    voxelMinFill,
    voxelFill,
    ageSizeFactor(age)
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

  vVisible = visible;
  vAge = age;
  vRefractory = refractory;
  vRefractoryProgress = clamp(refractoryProgress, 0.0, 1.0);
${lineageAssignment}
  vNormal = normalize(normalMatrix * normal);
  vLightDirection = normalize(mat3(viewMatrix) * lightDirection);

  gl_Position = projectionMatrix * modelViewMatrix * vec4(
    voxelPosition * visible,
    1.0
  );
}
`;
}
