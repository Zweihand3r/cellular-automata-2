export const planetSurfaceCellShader = /* glsl */ `
ivec2 planetSurfaceCell(ivec2 cell) {
  int width = int(gridSize.x);
  return ivec2((cell.x % width + width) % width, clamp(cell.y, 0, int(gridSize.y) - 1));
}
`;

export const planetDirectionShader = /* glsl */ `
vec3 planetDirection(vec2 point) {
  if (point.y <= 0.0) return vec3(0.0, -1.0, 0.0);
  if (point.y >= 1.0) return vec3(0.0, 1.0, 0.0);
  float longitude = fract(point.x) * 6.283185307179586;
  float latitude = (1.0 - point.y) * 3.141592653589793;
  return vec3(-cos(longitude) * sin(latitude), cos(latitude), sin(longitude) * sin(latitude));
}
`;
