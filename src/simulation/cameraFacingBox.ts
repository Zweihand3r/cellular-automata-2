import { BoxGeometry, BufferAttribute, InstancedBufferGeometry } from 'three';

// BoxGeometry stores faces as +X, -X, +Y, -Y, +Z, -Z groups of four vertices
// and six indices. The camera-facing box keeps the three positive faces.
const POSITIVE_FACE_GROUPS = [0, 2, 4];
const FACE_VERTEX_COUNT = 4;
const FACE_INDEX_COUNT = 6;

/**
 * A unit box holding only its +X, +Y and +Z faces, for instanced draws whose
 * vertex shader orients each face with `orientCameraFacingBoxFace`. A closed
 * box shows the viewer at most three faces, so this halves vertex work while
 * back-face culling still removes edge-on faces.
 */
export function createCameraFacingBoxGeometry() {
  const source = new BoxGeometry(1, 1, 1);
  const sourcePositions = source.getAttribute('position');
  const sourceNormals = source.getAttribute('normal');
  const sourceIndex = source.getIndex();
  const faceCount = POSITIVE_FACE_GROUPS.length;
  const positions = new Float32Array(faceCount * FACE_VERTEX_COUNT * 3);
  const normals = new Float32Array(faceCount * FACE_VERTEX_COUNT * 3);
  const indices = new Uint16Array(faceCount * FACE_INDEX_COUNT);

  if (!sourceIndex) throw new Error('BoxGeometry must be indexed.');

  POSITIVE_FACE_GROUPS.forEach((group, face) => {
    const sourceVertex = group * FACE_VERTEX_COUNT;

    for (let vertex = 0; vertex < FACE_VERTEX_COUNT; vertex += 1) {
      const target = (face * FACE_VERTEX_COUNT + vertex) * 3;
      positions[target] = sourcePositions.getX(sourceVertex + vertex);
      positions[target + 1] = sourcePositions.getY(sourceVertex + vertex);
      positions[target + 2] = sourcePositions.getZ(sourceVertex + vertex);
      normals[target] = sourceNormals.getX(sourceVertex + vertex);
      normals[target + 1] = sourceNormals.getY(sourceVertex + vertex);
      normals[target + 2] = sourceNormals.getZ(sourceVertex + vertex);
    }
    for (let index = 0; index < FACE_INDEX_COUNT; index += 1) {
      indices[face * FACE_INDEX_COUNT + index] =
        sourceIndex.getX(group * FACE_INDEX_COUNT + index)
        - sourceVertex
        + face * FACE_VERTEX_COUNT;
    }
  });
  source.dispose();

  const geometry = new InstancedBufferGeometry();
  geometry.setIndex(new BufferAttribute(indices, 1));
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new BufferAttribute(normals, 3));
  geometry.instanceCount = 0;
  return geometry;
}

/**
 * Requires `modelViewMatrix` and `projectionMatrix` with a rigid model-view
 * transform. Shadow depth passes reuse the display vertex shader, so faces
 * then turn toward the light camera instead.
 */
export const cameraFacingBoxShader = /* glsl */ `
// Per-axis side (+1 or -1) of the box centre that the viewer is on, in model
// space. Orthographic views look along -Z everywhere.
vec3 cameraFacingBoxSides(vec3 boxCenter) {
  vec3 toViewer = projectionMatrix[3][3] > 0.5
    ? vec3(0.0, 0.0, 1.0)
    : -(modelViewMatrix * vec4(boxCenter, 1.0)).xyz;
  // A vector times a rigid matrix applies its transpose: view to model space.
  vec3 modelToViewer = toViewer * mat3(modelViewMatrix);

  return vec3(
    modelToViewer.x < 0.0 ? -1.0 : 1.0,
    modelToViewer.y < 0.0 ? -1.0 : 1.0,
    modelToViewer.z < 0.0 ? -1.0 : 1.0
  );
}

// A face on the viewer's negative side turns half a revolution about one of
// its in-plane axes onto the opposite face. Turning, unlike mirroring, keeps
// its winding, so culling still drops a face the viewer sees edge-on or from
// within the box's slab on that axis.
void orientCameraFacingBoxFace(inout vec3 facePosition, inout vec3 faceNormal, vec3 sides) {
  if (dot(faceNormal, sides) < 0.0) {
    vec3 turnedAxes = faceNormal + faceNormal.yzx;
    facePosition *= 1.0 - 2.0 * turnedAxes;
    faceNormal = -faceNormal;
  }
}
`;
