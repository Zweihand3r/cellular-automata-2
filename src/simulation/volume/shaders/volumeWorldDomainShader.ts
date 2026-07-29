export const volumeWorldDomainShader = /* glsl */ `
const int VOLUME_WORLD_SHAPE_CUBE = 0;

bool isCellInVolumeWorld(
  ivec3 cell,
  ivec3 size,
  int shape
) {
  if (shape == VOLUME_WORLD_SHAPE_CUBE) {
    return true;
  }

  vec3 centeredCell =
    vec3(cell) + vec3(0.5) - vec3(size) * 0.5;
  float radius = float(min(min(size.x, size.y), size.z)) * 0.5;

  return dot(centeredCell, centeredCell) <= radius * radius;
}
`;
