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
uniform vec3 lightDirection;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform mat4 viewMatrix;
uniform mat3 normalMatrix;

flat out float vAlive;
flat out float vAge;
${lineageOutput}
out vec3 vNormal;
out vec3 vLightDirection;

const float BYTE_SCALE = 255.0;
const float PHASE_SCALE = 65535.0;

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

void main() {
  ivec3 cell = cellForInstance(gl_InstanceID);
  vec4 state = texelFetch(stateTexture, atlasTexelFor(cell), 0);
  float alive = step(0.5, state.r);
  vec3 centeredCell =
    vec3(cell) + vec3(0.5) - vec3(volumeSize) * 0.5;
  vec3 voxelPosition =
    centeredCell * cellScale +
    position * cellScale;

  vAlive = alive;
  vAge = unpackPhase(state.gb);
${lineageAssignment}
  vNormal = normalize(normalMatrix * normal);
  vLightDirection = normalize(mat3(viewMatrix) * lightDirection);

  gl_Position = projectionMatrix * modelViewMatrix * vec4(
    voxelPosition * alive,
    1.0
  );
}
`;
}
