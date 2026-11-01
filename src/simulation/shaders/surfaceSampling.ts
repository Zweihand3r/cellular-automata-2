export const planetSurfaceCellShader = /* glsl */ `
ivec2 planetSurfaceCell(ivec2 cell) {
  int width = int(gridSize.x);
  return ivec2((cell.x % width + width) % width, clamp(cell.y, 0, int(gridSize.y) - 1));
}
`;
