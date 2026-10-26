import { BufferAttribute, BufferGeometry } from 'three';
import {
  MAX_SMOOTH_SURFACE_SEGMENTS,
} from '../../../constants/surface';

export function createSmoothSurfaceGeometry(width: number, height: number) {
  const density = Math.min(2, MAX_SMOOTH_SURFACE_SEGMENTS / Math.max(width, height));
  const columns = Math.max(1, Math.ceil(width * density));
  const rows = Math.max(1, Math.ceil(height * density));
  const topVertices = (columns + 1) * (rows + 1);
  const vertexCount = topVertices + (columns + rows + 2) * 4;
  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);
  const indices = new Uint32Array(columns * rows * 6 + (columns + rows) * 12);
  let vertex = 0;
  let index = 0;

  function addVertex(u: number, v: number, elevation: number, nx: number, ny: number, nz: number) {
    positions.set([u - 0.5, elevation, 0.5 - v], vertex * 3);
    normals.set([nx, ny, nz], vertex * 3);
    vertex++;
  }

  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column <= columns; column++) {
      addVertex(column / columns, row / rows, 1, 0, 1, 0);
    }
  }
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const a = row * (columns + 1) + column;
      const b = a + 1;
      const c = a + columns + 1;
      indices.set([a, b, c, b, c + 1, c], index);
      index += 6;
    }
  }

  // Duplicate perimeter vertices give the skirts their own outward-facing normals.
  function addEdge(segments: number, edge: (t: number) => [number, number], nx: number, nz: number) {
    const start = vertex;
    for (let step = 0; step <= segments; step++) {
      const [u, v] = edge(step / segments);
      addVertex(u, v, 1, nx, 0, nz);
      addVertex(u, v, 0, nx, 0, nz);
    }
    for (let step = 0; step < segments; step++) {
      const a = start + step * 2;
      indices.set([a, a + 1, a + 2, a + 2, a + 1, a + 3], index);
      index += 6;
    }
  }
  addEdge(columns, (t) => [t, 0], 0, 1);
  addEdge(rows, (t) => [1, t], 1, 0);
  addEdge(columns, (t) => [1 - t, 1], 0, -1);
  addEdge(rows, (t) => [0, 1 - t], -1, 0);

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new BufferAttribute(normals, 3));
  geometry.setIndex(new BufferAttribute(indices, 1));
  return geometry;
}
